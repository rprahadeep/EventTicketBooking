from pydantic import BaseModel

class PaymentRequest(BaseModel):
    booking_id: str
    amount: float