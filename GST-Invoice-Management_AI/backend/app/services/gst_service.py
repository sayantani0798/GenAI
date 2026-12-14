from app.config import settings

from app.schemas.gst import GSTCalculationRequest

from app.helpers.gst_calculator import calculate_gst


class GSTService:

    @staticmethod
    def calculate(request: GSTCalculationRequest):

        return calculate_gst(
            unit_price=request.unit_price,
            quantity=request.quantity,
            gst_percentage=request.gst_percentage,
            supplier_state_code=settings.SUPPLIER_STATE_CODE,
            place_of_supply_state_code=(
                request.place_of_supply_state_code
            )
        )