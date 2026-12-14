from uuid import uuid4


def generate_invoice_number() -> str:

    unique_code = uuid4().hex[:12].upper()

    return f"INV-{unique_code}"