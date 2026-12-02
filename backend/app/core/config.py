from pydantic import BaseModel


class Settings(BaseModel):
    SECRET_KEY: str = "very-secret-key"


settings = Settings()
