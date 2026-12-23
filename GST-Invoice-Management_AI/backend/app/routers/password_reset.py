from fastapi import APIRouter, Depends, BackgroundTasks

from sqlalchemy.orm import Session

from app.database import get_db

from app.schemas.password_reset import (
    ForgotPasswordRequest,
    ResetPasswordRequest,
    PasswordResetResponse
)

from app.services.password_reset_service import (
    PasswordResetService
)


router = APIRouter(
    prefix="/api/auth",
    tags=["Password Reset"]
)


@router.post(
    "/forgot-password",
    response_model=PasswordResetResponse
)
def forgot_password(

    request: ForgotPasswordRequest,

    background_tasks: BackgroundTasks,

    db: Session = Depends(get_db)

):

    service = PasswordResetService(db)

    return service.forgot_password(
        request.email,
        background_tasks
    )


@router.post(
    "/reset-password",
    response_model=PasswordResetResponse
)
def reset_password(

    request: ResetPasswordRequest,

    db: Session = Depends(get_db)

):

    service = PasswordResetService(db)

    return service.reset_password(
        request.token,
        request.new_password
    )