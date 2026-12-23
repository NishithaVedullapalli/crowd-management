from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    app_name: str = "GHATSLOT API"
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db: str = "ghatslot_db"
    cors_origins: str = "http://localhost:5173"
    qr_secret: str = "dev-qr-secret"
    secret_key: str = "dev-secret-key"

    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore")


settings = Settings()