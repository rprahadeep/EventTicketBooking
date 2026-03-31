from fastapi import HTTPException


def validate_positive_amount(amount: float) -> None:
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than zero")
