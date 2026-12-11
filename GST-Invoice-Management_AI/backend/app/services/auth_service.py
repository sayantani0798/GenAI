from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.user import User

from app.repositories.user_repository import (
    UserRepository
)

from app.schemas.auth import (
    RegisterRequest,
    LoginRequest
)

from app.helpers.security import (
    hash_password,
    verify_password,
    create_access_token
)


class AuthService:

    def __init__(self, db: Session):

        self.db = db
        self.repository = UserRepository(db)

    def register(self, request: RegisterRequest):

        email = str(request.email).strip().lower()

        existing_user = self.repository.get_by_email(
            email
        )

        if existing_user:

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already registered"
            )

        user = User(
            full_name=request.full_name.strip(),
            email=email,
            password_hash=hash_password(
                request.password
            ),
            role="User",
            is_active=True
        )

        try:

            self.repository.create(user)
            self.db.commit()
            self.db.refresh(user)

            return user

        except IntegrityError:

            self.db.rollback()

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Unable to register user"
            )

    def login(self, request: LoginRequest):

        email = str(request.email).strip().lower()

        user = self.repository.get_by_email(email)

        if not user or not verify_password(
            request.password,
            user.password_hash
        ):

            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
                headers={"WWW-Authenticate": "Bearer"}
            )

        if not user.is_active:

            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is inactive"
            )

        token = create_access_token(user.user_id)

        return {
            "access_token": token,
            "token_type": "bearer"
        }