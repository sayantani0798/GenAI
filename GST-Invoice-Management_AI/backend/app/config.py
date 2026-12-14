from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):

    APP_NAME: str = "GST Invoice Management AI"
    APP_ENV: str = "development"

    # Database configuration
    DB_SERVER: str
    DB_NAME: str
    DB_DRIVER: str = "ODBC Driver 18 for SQL Server"
    DB_TRUST_SERVER_CERTIFICATE: str = "yes"

    # Supplier configuration
    SUPPLIER_NAME: str = "Demo Enterprises"
    SUPPLIER_STATE_CODE: str = "19"
    SUPPLIER_ADDRESS: str = ""
    SUPPLIER_GSTIN: str = ""
    SUPPLIER_PHONE: str = ""
    SUPPLIER_EMAIL: str = ""

    # JWT configuration
    JWT_SECRET: str
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8-sig",
        extra="ignore"
    )


settings = Settings()