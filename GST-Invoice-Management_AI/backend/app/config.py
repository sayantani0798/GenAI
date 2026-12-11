from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):

    APP_NAME: str = "GST Invoice Management AI"
    APP_ENV: str = "development"

    DB_SERVER: str
    DB_NAME: str
    DB_DRIVER: str = "ODBC Driver 18 for SQL Server"
    DB_TRUST_SERVER_CERTIFICATE: str = "yes"

    SUPPLIER_NAME: str = "Demo Enterprises"
    SUPPLIER_STATE_CODE: str = "19"

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8-sig",
        extra="ignore"
    )


settings = Settings()
