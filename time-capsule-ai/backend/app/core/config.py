from pydantic import BaseSettings

class Settings(BaseSettings):
    database_url: str
    openai_api_key: str | None = None
    llm_provider: str | None = None

    class Config:
        env_file = "../../.env"

settings = Settings()
