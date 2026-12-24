from openai import OpenAI
from app.config import settings


def get_openai_client() -> OpenAI:

    if not settings.OPENAI_API_KEY:
        raise RuntimeError(
            "OpenAI API key is not configured."
        )

    return OpenAI(
        api_key=settings.OPENAI_API_KEY,
        timeout=settings.OPENAI_TIMEOUT,
        max_retries=1
    )