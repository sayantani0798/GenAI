import smtplib
import ssl
import logging

from email.message import EmailMessage

from app.config import settings


logger = logging.getLogger(__name__)


class EmailService:

    @staticmethod
    def send_password_reset_email(
        recipient: str,
        reset_link: str
    ) -> None:

        message = EmailMessage()

        message["Subject"] = (
            "GST Invoice AI - Password Reset"
        )

        message["From"] = settings.SMTP_FROM_EMAIL
        message["To"] = recipient

        message.set_content(
            f"""
Hello,

We received a request to reset your GST Invoice AI password.

Please open the following link to reset your password:

{reset_link}

This link will expire in
{settings.PASSWORD_RESET_EXPIRE_MINUTES} minutes.

If you did not request a password reset,
you can ignore this email.

Regards,
GST Invoice AI Team
"""
        )

        try:

            context = ssl.create_default_context()

            with smtplib.SMTP(
                settings.SMTP_HOST,
                settings.SMTP_PORT,
                timeout=15
            ) as server:

                server.ehlo()

                server.starttls(context=context)

                server.ehlo()

                server.login(
                    settings.SMTP_USERNAME,
                    settings.SMTP_PASSWORD
                )

                server.send_message(message)

        except Exception:

            logger.error(
                "Password reset email delivery failed."
            )