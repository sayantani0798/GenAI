from fastapi import APIRouter, Depends

from sqlalchemy.orm import Session

from app.database import get_db

from app.schemas.ai_assistant import (
    AIChatRequest,
    AIChatResponse
)

from app.services.ai_service import AIService

from app.ai.business_context import BusinessContext

from app.helpers.dependencies import get_current_user


router = APIRouter(

    prefix="/api/ai",

    tags=["AI Business Assistant"]

)


# General AI Assistant
# No JWT required

@router.post(
    "/chat",
    response_model=AIChatResponse
)
def chat(request: AIChatRequest):

    service = AIService()

    return service.chat(request.question)


# Business AI Assistant
# JWT required

@router.post(
    "/business-chat",
    response_model=AIChatResponse
)
def business_chat(

    request: AIChatRequest,

    db: Session = Depends(get_db),

    current_user=Depends(get_current_user)

):

    context = BusinessContext(db)

    business_data = context.get_business_context()

    # Release the read transaction before
    # waiting for the external AI service.
    db.rollback()

    service = AIService()

    return service.business_chat(

        question=request.question,

        business_data=business_data

    )