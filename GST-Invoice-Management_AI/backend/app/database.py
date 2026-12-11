from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.config import settings


connection_url = URL.create(
    "mssql+pyodbc",
    host=settings.DB_SERVER,
    database=settings.DB_NAME,
    query={
        "driver": settings.DB_DRIVER,
        "Trusted_Connection": "yes",
        "Encrypt": "yes",
        "TrustServerCertificate":
            settings.DB_TRUST_SERVER_CERTIFICATE
    }
)


engine = create_engine(
    connection_url,
    pool_pre_ping=True,
    echo=False
)


SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    expire_on_commit=False
)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
