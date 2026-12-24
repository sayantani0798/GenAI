import json
import logging

from fastapi import HTTPException

from openai import (
    AuthenticationError,
    RateLimitError,
    APITimeoutError,
    APIConnectionError,
    APIError
)

from app.ai.openai_client import get_openai_client

from app.ai.prompts import (
    BUSINESS_ASSISTANT_PROMPT,
    BUSINESS_DATA_PROMPT
)

from app.config import settings

from app.schemas.ai_assistant import AIChatResponse


logger = logging.getLogger(__name__)


class AIService:

    def chat(self, question: str) -> AIChatResponse:

        return self._generate_response(

            question=question,

            instructions=BUSINESS_ASSISTANT_PROMPT,

            input_text=question

        )


    def business_chat(
        self,
        question: str,
        business_data: dict
    ) -> AIChatResponse:

        context = json.dumps(

            business_data,

            ensure_ascii=False,

            default=str

        )

        input_text = json.dumps({

            "business_data": json.loads(context),

            "question": question

        }, ensure_ascii=False)


        return self._generate_response(

            question=question,

            instructions=BUSINESS_DATA_PROMPT,

            input_text=input_text

        )


    def _generate_response(
        self,
        question: str,
        instructions: str,
        input_text: str
    ) -> AIChatResponse:

        question = question.strip()

        if len(question) < 2:

            raise HTTPException(
                status_code=400,
                detail="Please enter a valid question."
            )

        try:

            client = get_openai_client()

            response = client.responses.create(

                model=settings.OPENAI_MODEL,

                instructions=instructions,

                input=input_text,

                max_output_tokens=(
                    settings.OPENAI_MAX_OUTPUT_TOKENS
                ),

                store=False

            )

            answer = response.output_text.strip()

            if not answer:

                raise HTTPException(
                    status_code=502,
                    detail="AI returned an empty response."
                )

            return AIChatResponse(

                question=question,

                answer=answer,

                model=settings.OPENAI_MODEL

            )

        except RuntimeError:

            raise HTTPException(
                status_code=503,
                detail="AI service is not configured."
            )

        except AuthenticationError:

            raise HTTPException(
                status_code=503,
                detail="AI authentication failed."
            )

        except RateLimitError:

            raise HTTPException(
                status_code=429,
                detail="AI usage limit reached."
            )

        except APITimeoutError:

            raise HTTPException(
                status_code=504,
                detail="AI request timed out."
            )

        except APIConnectionError:

            raise HTTPException(
                status_code=503,
                detail="Unable to connect to AI service."
            )

        except APIError:

            logger.error("AI API request failed.")

            raise HTTPException(
                status_code=502,
                detail="Unable to generate AI response."
            )