from sqlalchemy import (
    Column,
    Integer,
    String,
    Unicode,
    Boolean,
    DateTime,
    Index,
    text,
    func
)

from app.database import Base


class User(Base):

    __tablename__ = "Users"

    user_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    full_name = Column(
        Unicode(100),
        nullable=False
    )

    email = Column(
        Unicode(256),
        unique=True,
        nullable=False
    )

    password_hash = Column(
        Unicode(500),
        nullable=False
    )

    role = Column(
        Unicode(20),
        default="User",
        nullable=False
    )

    is_active = Column(
        Boolean,
        default=True,
        nullable=False
    )

    created_at = Column(
        DateTime,
        server_default=func.sysutcdatetime(),
        nullable=False
    )

    # Forgot Password fields

    reset_token_hash = Column(
        String(64),
        nullable=True
    )

    reset_token_expires_at = Column(
        DateTime,
        nullable=True
    )


# Filtered unique index for SQL Server

Index(
    "IX_Users_ResetTokenHash",
    User.reset_token_hash,
    unique=True,
    mssql_where=text(
        "reset_token_hash IS NOT NULL"
    )
)