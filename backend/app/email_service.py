"""Email sending service — separated from main.py to break circular imports."""
import os, smtplib
from email.mime.text import MIMEText
from .exceptions import logger


def send_email(to: str, subject: str, html_body: str):
    host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    port = int(os.getenv("SMTP_PORT", "587"))
    user = os.getenv("SMTP_USER", "")
    password = os.getenv("SMTP_PASSWORD", "")
    if not user or not password:
        logger.info(f"SMTP not configured — would send to {to}: {subject}")
        return
    try:
        msg = MIMEText(html_body, "html")
        msg["Subject"] = subject
        msg["From"] = user
        msg["To"] = to
        with smtplib.SMTP(host, port) as s:
            s.starttls()
            s.login(user, password)
            s.send_message(msg)
        logger.info(f"Email sent to {to}: {subject}")
    except Exception as e:
        logger.error(f"Failed to send email to {to}: {e}")
