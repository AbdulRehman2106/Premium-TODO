# Security Improvements

## 1. Unauthenticated File Upload Endpoint

### Current Situation
Already documented in backend/README.md improvement #2. `POST /upload` has no authentication, no file size limit, no type validation.

### Problem
Unrestricted file upload -- anyone can upload arbitrary files.

### Impact
Security

### Priority
Critical

(Full details in backend/README.md improvement #2)

---

## 2. get_team Endpoint Allows Unauthenticated Team Data Access

### Current Situation
Already documented in backend/README.md improvement #3. `GET /teams/{id}` has no auth check.

### Problem
Team data exposed without authentication.

### Impact
Security

### Priority
Critical

(Full details in backend/README.md improvement #3)

---

## 3. OTP Brute Force -- No Rate Limit on Verification Attempts

### Current Situation
```python
@app.post("/auth/verify-otp")
def verify_otp(email: str, code: str, ...):
    otp = session.exec(select(OTP).where(OTP.email == email, OTP.code == code, OTP.purpose == purpose, OTP.used == False).first()
```
The OTP verification endpoint has no rate limiting. An attacker can brute-force a 6-digit code (1M combinations) with unlimited attempts.

### Problem
- 6-digit OTP has only 1,000,000 combinations
- No rate limiting on verify-otp endpoint
- At 100 requests/second (trivial for localhost), full brute force takes ~3 hours
- With targeted attacks (likely DOB or sequential codes), much faster
- OTP codes remain valid for 10 minutes -- enough time for brute force

### Impact
Security

### Recommended Improvement
Add rate limiting to verify-otp (max 5 attempts per email per minute):
```python
# In verify_otp endpoint
attempts_key = f"otp_attempt:{email}"
recent_attempts = cache.get(attempts_key) or 0
if recent_attempts >= 5:
    raise HTTPException(status_code=429, detail="Too many attempts")
cache.set(attempts_key, recent_attempts + 1, ex=60)

# Also invalidate all previous OTPs for this email after 3 failed attempts
if recent_attempts >= 3:
    session.exec(update(OTP).where(OTP.email == email, OTP.used == False).values(used=True))
```

### Implementation Steps
1. Add in-memory attempt counter for verify-otp (or Redis-backed)
2. Set max 5 attempts per email per 60-second window
3. Invalidate all pending OTPs for that email after 3 failed attempts
4. Add exponential delay on failing attempts

### Estimated Effort
Low (30 min)

### Priority
High

### Expected Benefits
- OTP brute force prevented
- Account takeover via OTP guessing mitigated

### Confidence
High

---

## 4. JWT Token Not in Blacklist Check for WebSocket Connections

### Current Situation
The WebSocket endpoint checks token validity and blacklist on connect:
```python
jti = payload.get("jti")
if session.exec(select(TokenBlacklist).where(TokenBlacklist.jti == jti)).first():
    await ws.close(code=4001)
    return
```

### Problem
- The blacklist check only happens at connection time, not during the session
- If a user logs out (blacklisting their token), their WebSocket stays open
- The WS can still receive real-time data after the user "logs out"
- Messages sent to the user after logout are delivered via the open WS
- No periodic re-validation of the connection's authorization

### Impact
Security

### Recommended Improvement
Add periodic token re-validation for WebSocket connections:
```python
async def websocket_endpoint(ws: WebSocket, user_id: str, token: str = Query(...), session: Session = Depends(get_session)):
    # Initial validation
    ...
    await manager.connect(user_id, ws)
    try:
        while True:
            data = await asyncio.wait_for(ws.receive_text(), timeout=60)
            await manager.send_to_user(user_id, {"type": "pong", "data": data})
    except asyncio.TimeoutError:
        # Re-validate token periodically
        try:
            payload = decode_token(token)
            jti = payload.get("jti")
            if session.exec(select(TokenBlacklist).where(TokenBlacklist.jti == jti)).first():
                await ws.close(code=4001)
                return
        except Exception:
            await ws.close(code=4001)
            return
    except WebSocketDisconnect:
        manager.disconnect(user_id, ws)
```

### Implementation Steps
1. Add `asyncio.wait_for` timeout to the receive loop (e.g., 60 seconds)
2. On timeout, re-validate the token against the blacklist
3. Close connection if token is revoked
4. Add periodic ping/pong for health checking

### Estimated Effort
Low (30 min)

### Priority
Medium

### Expected Benefits
- WebSocket connections respect token revocation
- Logged-out users stop receiving real-time data

### Confidence
High

---

## 5. Forgot-Password Endpoint Accepts OTP Parameters via Query String (Server Logs)

### Current Situation
```python
@app.post("/auth/forgot-password")
def forgot_password(email: str, code: str, new_password: str, session: Session = Depends(get_session)):
```
All three parameters are passed as query parameters, which are logged in server access logs.

### Problem
- OTP code and new password appear in server access logs (GET-parameter style on a POST endpoint)
- Logs are often stored in plaintext, accessible to operations
- Anyone with log access can see user passwords and reset codes
- The endpoint is `POST` semantically but uses query parameters as if it were `GET`

### Impact
Security

### Recommended Improvement
Use a request body instead of query parameters:
```python
class ForgotPasswordRequest(SQLModel):
    email: str
    code: str
    new_password: str

@app.post("/auth/forgot-password")
def forgot_password(body: ForgotPasswordRequest, session: Session = Depends(get_session)):
```

### Implementation Steps
1. Create `ForgotPasswordRequest` model class
2. Change endpoint to accept body instead of query params
3. Update any frontend callers to send body JSON instead of query params

### Estimated Effort
Low (15 min)

### Priority
High

### Expected Benefits
- No OTP/password leakage in logs
- Proper REST semantics

### Confidence
High
