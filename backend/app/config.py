from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    mongodb_url: str = "mongodb://localhost:27017"
    database_name: str = "devcentral"
    # Where people open the site. GitHub sends them back to {app_url}/api/auth/callback.
    app_url: str = "http://localhost:3000"
    github_client_id: str = ""
    github_client_secret: str = ""
    # Signs sessions. Create one with: python -c "import secrets; print(secrets.token_hex(32))"
    secret_key: str = ""

    @property
    def sign_in_enabled(self) -> bool:
        return bool(self.github_client_id and self.github_client_secret and len(self.secret_key) >= 32)


settings = Settings()
