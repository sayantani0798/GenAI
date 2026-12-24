from pydantic import BaseModel, Field


class AIChatRequest(BaseModel):

    question: str = Field(
        min_length=2,
        max_length=2000
    )


class AIChatResponse(BaseModel):

    question: str
    answer: str
    model: str