"""Auth endpoints: register, login, logout, refresh, OTP, password management."""
import re, secrets, random, string
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session, select
from datetime import timedelta, datetime as dt_datetime, timezone
from uuid import UUID

from ..database import get_session
from ..models import (
    User, UserCreate, UserUpdate, RegisterRequest, UserPublic,
    OTP, TokenBlacklist
)
from ..auth import (
    get_password_hash, verify_password, create_access_token, create_refresh_token,
    get_current_user as auth_get_current_user, decode_token,
    oauth2_scheme
)
from ..exceptions import BusinessRuleError

router = APIRouter(tags=["auth"])


@router.get("/auth/me", response_model=UserPublic)
def get_me(current_user: User = Depends(auth_get_current_user)):
    return current_user


@router.patch("/auth/me", response_model=UserPublic)
def update_me(
    update: UserUpdate,
    current_user: User = Depends(auth_get_current_user),
    session: Session = Depends(get_session)
):
    if update.email:
        existing = session.exec(select(User).where(User.email == update.email)).first()
        if existing and existing.id != current_user.id:
            raise BusinessRuleError(detail="Email already in use")
        current_user.email = update.email
    if update.full_name:
        current_user.full_name = update.full_name
    session.add(current_user)
    session.commit()
    session.refresh(current_user)
    return current_user


@router.post("/auth/change-password")
def change_password(
    old_password: str, new_password: str,
    current_user: User = Depends(auth_get_current_user),
    token: str = Depends(oauth2_scheme),
    session: Session = Depends(get_session)
):
    if not verify_password(old_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    current_user.hashed_password = get_password_hash(new_password)
    try:
        payload = decode_token(token)
        jti = payload.get("jti")
        exp = payload.get("exp")
        if jti and exp:
            blacklisted = TokenBlacklist(jti=jti, expires_at=dt_datetime.fromtimestamp(exp, tz=timezone.utc))
            session.add(blacklisted)
    except Exception:
        pass
    session.add(current_user)
    session.commit()
    new_access_token = create_access_token(data={"sub": current_user.email})
    new_refresh_token = create_refresh_token(data={"sub": current_user.email})
    return {"status": "success", "access_token": new_access_token, "refresh_token": new_refresh_token}


@router.post("/auth/register", response_model=UserPublic)
def register(body: RegisterRequest, session: Session = Depends(get_session)):
    if not re.match(r'^[^@\s]+@[^@\s]+\.[^@\s]+$', body.email):
        raise BusinessRuleError(detail="Invalid email format")
    if len(body.password) < 8:
        raise BusinessRuleError(detail="Password must be at least 8 characters")
    if not re.search(r'[A-Z]', body.password):
        raise BusinessRuleError(detail="Password must contain at least one uppercase letter")
    if not re.search(r'[a-z]', body.password):
        raise BusinessRuleError(detail="Password must contain at least one lowercase letter")
    if not re.search(r'[0-9]', body.password):
        raise BusinessRuleError(detail="Password must contain at least one number")
    if not re.search(r'[^A-Za-z0-9]', body.password):
        raise BusinessRuleError(detail="Password must contain at least one special character")
    db_user = session.exec(select(User).where(User.email == body.email)).first()
    if db_user:
        raise BusinessRuleError(detail="Email already registered")
    full_name = body.full_name or body.name
    hashed_pwd = get_password_hash(body.password)
    new_user = User(email=body.email, full_name=full_name, hashed_password=hashed_pwd)
    session.add(new_user)
    session.commit()
    session.refresh(new_user)
    return new_user


@router.post("/auth/send-otp")
def send_otp(email: str, purpose: str = "verify", session: Session = Depends(get_session)):
    from ..email_service import send_email
    recent = session.exec(
        select(OTP).where(OTP.email == email, OTP.purpose == purpose).order_by(OTP.created_at.desc())
    ).first()
    if recent and (dt_datetime.now(timezone.utc).replace(tzinfo=None) - recent.created_at).total_seconds() < 60:
        raise HTTPException(status_code=429, detail="Please wait 60s before requesting another OTP")
    code = "".join(random.choices(string.digits, k=6))
    expires_at = dt_datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(minutes=10)
    otp = OTP(email=email, code=code, purpose=purpose, expires_at=expires_at)
    session.add(otp)
    session.commit()
    body_html = f"""
    <div style="font-family:system-ui;padding:40px;background:#050005;color:#fff;border-radius:20px;text-align:center">
      <h1 style="font-size:48px;background:linear-gradient(to right,#FF0080,#7928CA);-webkit-background-clip:text;-webkit-text-fill-color:transparent">TODO</h1>
      <h2 style="color:#fff;margin:20px 0">{'Verify your email' if purpose == 'verify' else 'Reset your password'}</h2>
      <div style="font-size:36px;letter-spacing:8px;background:#150015;padding:20px;border-radius:12px;margin:20px 0;border:1px solid #FF008040">{code}</div>
      <p style="color:#888">This code expires in 10 minutes</p>
    </div>
    """
    send_email(email, f"Your TODO OTP: {code}", body_html)
    return {"status": "success", "message": f"OTP sent to {email}"}


@router.post("/auth/verify-otp")
def verify_otp(email: str, code: str, purpose: str = "verify", session: Session = Depends(get_session)):
    otp = session.exec(
        select(OTP).where(OTP.email == email, OTP.code == code, OTP.purpose == purpose, OTP.used == False).order_by(OTP.created_at.desc())
    ).first()
    if not otp:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    if dt_datetime.now(timezone.utc).replace(tzinfo=None) > otp.expires_at:
        raise HTTPException(status_code=400, detail="OTP has expired")
    otp.used = True
    session.add(otp)
    session.commit()
    return {"status": "success", "message": "OTP verified"}


@router.post("/auth/forgot-password")
def forgot_password(email: str, code: str, new_password: str, session: Session = Depends(get_session)):
    otp = session.exec(
        select(OTP).where(OTP.email == email, OTP.code == code, OTP.purpose == "reset", OTP.used == False).order_by(OTP.created_at.desc())
    ).first()
    if not otp:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    if dt_datetime.now(timezone.utc).replace(tzinfo=None) > otp.expires_at:
        raise HTTPException(status_code=400, detail="OTP has expired")
    otp.used = True
    session.add(otp)
    user = session.exec(select(User).where(User.email == email)).first()
    if not user:
        # Don't reveal whether the email exists — generic success (anti-enumeration).
        session.commit()
        return {"status": "success", "message": "Password reset successful"}
    user.hashed_password = get_password_hash(new_password)
    session.add(user)
    session.commit()
    return {"status": "success", "message": "Password reset successful"}


@router.post("/auth/login")
def login(form_data: OAuth2PasswordRequestForm = Depends(), session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.email == form_data.username)).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    access_token = create_access_token(data={"sub": user.email})
    refresh_token = create_refresh_token(data={"sub": user.email})
    return {"access_token": access_token, "refresh_token": refresh_token, "token_type": "bearer"}


@router.post("/auth/refresh")
def refresh_token(refresh_token: str, session: Session = Depends(get_session)):
    try:
        payload = decode_token(refresh_token)
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        email = payload.get("sub")
        jti = payload.get("jti")
        if not email or not jti:
            raise HTTPException(status_code=401, detail="Invalid token payload")
        blacklisted = session.exec(select(TokenBlacklist).where(TokenBlacklist.jti == jti)).first()
        if blacklisted:
            raise HTTPException(status_code=401, detail="Token revoked")
        user = session.exec(select(User).where(User.email == email)).first()
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    new_access_token = create_access_token(data={"sub": email})
    new_refresh_token = create_refresh_token(data={"sub": email})
    return {"access_token": new_access_token, "refresh_token": new_refresh_token, "token_type": "bearer"}


@router.post("/auth/logout")
def logout(
    token: str = Depends(oauth2_scheme),
    session: Session = Depends(get_session),
):
    try:
        payload = decode_token(token)
        jti = payload.get("jti")
        exp = payload.get("exp")
        if jti and exp:
            blacklisted = TokenBlacklist(jti=jti, expires_at=dt_datetime.fromtimestamp(exp, tz=timezone.utc))
            session.add(blacklisted)
            session.commit()
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")
    return {"status": "success", "message": "Logged out"}
