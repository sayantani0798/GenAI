from decimal import Decimal, ROUND_HALF_UP
from num2words import num2words


def amount_in_words(amount: Decimal) -> str:

    amount = Decimal(str(amount)).quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP
    )

    if amount < 0:
        raise ValueError("Amount cannot be negative")

    rupees = int(amount)

    paise = int(
        (amount - Decimal(rupees)) * 100
    )

    words = num2words(
        rupees,
        lang="en_IN"
    ).title()

    result = f"{words} Rupees"

    if paise > 0:

        paise_words = num2words(
            paise,
            lang="en_IN"
        ).title()

        result += f" And {paise_words} Paise"

    return result + " Only"