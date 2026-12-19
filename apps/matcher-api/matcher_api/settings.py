"""Validated runtime configuration with masked secret values."""

from functools import lru_cache

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class MatcherSettings(BaseSettings):
    """Environment-backed settings for the private matcher service."""

    model_config = SettingsConfigDict(
        case_sensitive=False,
        extra="ignore",
    )

    matcher_api_token: SecretStr | None = None
    gemini_api_key: SecretStr | None = None
    gemini_model: str = Field(
        default="gemini-2.5-flash",
        pattern=r"^[a-zA-Z0-9._-]+$",
    )
    host: str = "127.0.0.1"
    port: int = Field(default=8000, ge=1, le=65535)

    @field_validator("matcher_api_token", "gemini_api_key", mode="before")
    @classmethod
    def normalize_secret(cls, value: object) -> SecretStr | None:
        """Reject blank credentials and remove accidental surrounding whitespace."""

        if value is None:
            return None
        raw_value = (
            value.get_secret_value() if isinstance(value, SecretStr) else str(value)
        )
        normalized = raw_value.strip()
        return SecretStr(normalized) if normalized else None


@lru_cache(maxsize=1)
def get_settings() -> MatcherSettings:
    """Load immutable process configuration once without retaining plain secrets."""

    return MatcherSettings()
