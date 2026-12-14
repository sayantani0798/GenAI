from fastapi import APIRouter, Depends

from app.helpers.dependencies import get_current_user

from app.schemas.gst import (
    GSTCalculationRequest,
    GSTCalculationResponse
)

from app.services.gst_service import GSTService


router = APIRouter(
    prefix="/api/gst",
    tags=["GST Calculation"],
    dependencies=[Depends(get_current_user)]
)


@router.post(
    "/calculate",
    response_model=GSTCalculationResponse
)
def calculate(request: GSTCalculationRequest):

    return GSTService.calculate(request)