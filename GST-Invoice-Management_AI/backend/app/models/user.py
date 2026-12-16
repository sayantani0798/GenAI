from sqlalchemy import (
    Column,
    Integer,
    Unicode,
    Boolean,
    DateTime,
    func
)

from app.database import Base


class User(Base):

    __tablename__ = "Users"

    user_id = Column(
        Integer,
        primary_key=True,
        autoincrement=True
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
        nullable=False,
        default="User"
    )

    is_active = Column(
        Boolean,
        nullable=False,
        default=True
    )

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.sysutcdatetime()
    )