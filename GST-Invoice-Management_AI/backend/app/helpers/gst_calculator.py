from decimal import Decimal, ROUND_HALF_UP


ZERO = Decimal("0.00")
TWO = Decimal("2")
HUNDRED = Decimal("100")
MONEY_PRECISION = Decimal("0.01")


def round_money(amount: Decimal) -> Decimal:

    return amount.quantize(
        MONEY_PRECISION,
        rounding=ROUND_HALF_UP
    )


def calculate_gst(
    unit_price: Decimal,
    quantity: int,
    gst_percentage: Decimal,
    supplier_state_code: str,
    place_of_supply_state_code: str
) -> dict:

    if unit_price < 0:
        raise ValueError("Price cannot be negative")

    if quantity <= 0:
        raise ValueError("Quantity must be positive")

    if not ZERO <= gst_percentage <= HUNDRED:
        raise ValueError("Invalid GST percentage")

    taxable_amount = round_money(
        unit_price * quantity
    )

    cgst_percentage = ZERO
    sgst_percentage = ZERO
    igst_percentage = ZERO

    cgst_amount = ZERO
    sgst_amount = ZERO
    igst_amount = ZERO

    if supplier_state_code == place_of_supply_state_code:

        transaction_type = "Intra-State"

        cgst_percentage = gst_percentage / TWO
        sgst_percentage = gst_percentage / TWO

        cgst_amount = round_money(
            taxable_amount * cgst_percentage / HUNDRED
        )

        sgst_amount = round_money(
            taxable_amount * sgst_percentage / HUNDRED
        )

    else:

        transaction_type = "Inter-State"

        igst_percentage = gst_percentage

        igst_amount = round_money(
            taxable_amount * igst_percentage / HUNDRED
        )

    total_gst = round_money(
        cgst_amount + sgst_amount + igst_amount
    )

    grand_total = round_money(
        taxable_amount + total_gst
    )

    return {
        "transaction_type": transaction_type,
        "supplier_state_code": supplier_state_code,
        "place_of_supply_state_code":
            place_of_supply_state_code,
        "unit_price": unit_price,
        "quantity": quantity,
        "gst_percentage": gst_percentage,
        "taxable_amount": taxable_amount,
        "cgst_percentage": cgst_percentage,
        "sgst_percentage": sgst_percentage,
        "igst_percentage": igst_percentage,
        "cgst_amount": cgst_amount,
        "sgst_amount": sgst_amount,
        "igst_amount": igst_amount,
        "total_gst": total_gst,
        "grand_total": grand_total
    }
