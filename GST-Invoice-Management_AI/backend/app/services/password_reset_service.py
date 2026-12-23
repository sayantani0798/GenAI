import secrets
import hashlib

from datetime import datetime, timedelta, timezone

from urllib.parse import urlencode

from fastapi import HTTPException, BackgroundTasks

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.config import settings
from app.models.user import User

from app.helpers.security import hash_password

from app.services.email_service import EmailService


class PasswordResetService:

    def __init__(self, db: Session):

        self.db = db

    @staticmethod
    def hash_token(token: str) -> str:

        return hashlib.sha256(
            token.encode("utf-8")
        ).hexdigest()

    @staticmethod
    def utc_now() -> datetime:

        return datetime.now(
            timezone.utc
        ).replace(tzinfo=None)

    def forgot_password(
        self,
        email: str,
        background_tasks: BackgroundTasks
    ) -> dict:

        response = {
            "message": (
                "If an account exists with this email, "
                "a password reset link will be sent."
            )
        }

        email = email.strip().lower()

        user = self.db.execute(

            select(User).where(
                User.email == email,
                User.is_active == True
            )

        ).scalar_one_or_none()

        if user is None:

            return response

        token = secrets.token_urlsafe(32)

        user.reset_token_hash = self.hash_token(token)

        user.reset_token_expires_at = (
            self.utc_now()
            + timedelta(
                minutes=settings.PASSWORD_RESET_EXPIRE_MINUTES
            )
        )

        self.db.commit()

        query = urlencode({"token": token})

        reset_link = (
            f"{settings.FRONTEND_URL.rstrip('/')}"
            f"/reset-password?{query}"
        )

        background_tasks.add_task(
            EmailService.send_password_reset_email,
            user.email,
            reset_link
        )

        return response

    def reset_password(
        self,
        token: str,
        new_password: str
    ) -> dict:

        token_hash = self.hash_token(token)

        user_id = self.db.execute(

            select(User.user_id).where(

                User.reset_token_hash == token_hash,

                User.reset_token_expires_at >
                self.utc_now(),

                User.is_active == True

            )

        ).scalar_one_or_none()

        if user_id is None:

            raise HTTPException(
                status_code=400,
                detail="Invalid or expired password reset link."
            )

        password_hash = hash_password(new_password)

        result = self.db.execute(

            update(User)

            .where(

                User.user_id == user_id,

                User.reset_token_hash == token_hash,

                User.reset_token_expires_at >
                self.utc_now(),

                User.is_active == True

            )

            .values(

                password_hash=password_hash,

                reset_token_hash=None,

                reset_token_expires_at=None

            )

        )

        if result.rowcount != 1:

            self.db.rollback()

            raise HTTPException(
                status_code=400,
                detail="Invalid or expired password reset link."
            )

        self.db.commit()

        return {
            "message": "Password reset successfully."
        }