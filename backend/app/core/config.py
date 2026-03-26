from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Darija AI - Moroccan Localization Engine"
    app_env: str = "dev"
    app_host: str = "0.0.0.0"
    app_port: int = 8000
    database_url: str = "sqlite:///./darija_ai.db"
    anthropic_api_key: str = ""
    anthropic_model: str = "claude-sonnet-4-20250514"
    anthropic_timeout_seconds: float = 30.0
    google_api_key: str = ""
    google_model: str = "gemini-1.5-flash"
    stripe_secret_key: str = ""
    frontend_url: str = "http://localhost:3000"
    jwt_secret_key: str = "change-me-in-production"
    jwt_expire_minutes: int = 1440

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
