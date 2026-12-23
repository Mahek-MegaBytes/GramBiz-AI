import logging
import os
import smtplib
from email.message import EmailMessage
from email.utils import formataddr
from html import escape

from app.config import (
    FRONTEND_URL,
    SMTP_HOST,
    SMTP_PORT,
    is_smtp_configured,
)

logger = logging.getLogger(__name__)


def send_welcome_email(full_name: str, recipient_email: str) -> None:
    if not is_smtp_configured():
        logger.info("Welcome email skipped: SMTP credentials are not configured.")
        return

    smtp_username = os.getenv("SMTP_USERNAME", "").strip()
    smtp_password = os.getenv("SMTP_PASSWORD", "").strip()
    email_from = os.getenv("EMAIL_FROM", "").strip() or smtp_username

    login_url = f"{FRONTEND_URL.rstrip('/')}/login"
    sender_address = email_from

    safe_name = escape(full_name)
    safe_email = escape(recipient_email)
    safe_login_url = escape(login_url, quote=True)

    message = EmailMessage()
    message["Subject"] = "Welcome to GramBiz AI!"
    message["From"] = formataddr(("GramBiz AI", sender_address))
    message["To"] = recipient_email

    message.set_content(
        f"""Hello {full_name},

Welcome to GramBiz AI!

Your account has been successfully created.
Registered email: {recipient_email}

You can now sign in to GramBiz AI:
{login_url}

Best regards,
GramBiz AI Team
"""
    )

    message.add_alternative(
        f"""<!DOCTYPE html>
<html>
<body style="margin:0;padding:30px;background-color:#f5f6fa;font-family:Arial,sans-serif;color:#172033;">
  <div style="max-width:560px;margin:auto;padding:32px;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;">
    <h1 style="color:#101B3D;margin-bottom:24px;">Welcome to <span style="color:#FF2E93;">GramBiz AI</span>!</h1>
    <p>Hello <strong>{safe_name}</strong>,</p>
    <p>Your account has been successfully created. We're excited to have you with us!</p>
    <div style="background:#f8f9fc;padding:16px;border-radius:10px;margin:24px 0;">
      <p style="margin:0 0 8px;"><strong>Registered email</strong></p>
      <p style="margin:0;">{safe_email}</p>
    </div>
    <div style="margin:28px 0;">
      <a href="{safe_login_url}" style="display:inline-block;padding:14px 28px;background:#FF2E93;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;">
        Sign in to GramBiz AI
      </a>
    </div>
    <p style="color:#64748b;font-size:13px;">If you did not create this account, please ignore this email.</p>
  </div>
</body>
</html>""",
        subtype="html",
    )

    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(smtp_username, smtp_password)
            server.send_message(message)
        logger.info("Welcome email sent to %s", recipient_email)
    except Exception:
        logger.exception("Failed to send welcome email to %s", recipient_email)
