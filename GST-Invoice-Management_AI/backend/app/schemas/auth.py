from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    ConfigDict
)


class RegisterRequest(BaseModel):

    full_name: str = Field(
        min_length=2,
        max_length=100
    )

    email: EmailStr = Field(max_length=256)

    password: str = Field(
        min_length=8,
        max_length=128
    )


class LoginRequest(BaseModel):

    email: EmailStr = Field(max_length=256)

    password: str = Field(
        min_length=1,
        max_length=128
    )


class UserResponse(BaseModel):

    user_id: int
    full_name: str
    email: EmailStr
    role: str
    is_active: bool

    model_config = ConfigDict(
        from_attributes=True
    )


class TokenResponse(BaseModel):

    access_token: str
    token_type: str = "bearer"