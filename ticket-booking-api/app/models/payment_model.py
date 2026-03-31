from pydantic import BaseModel
from datetime import datetime

class PaymentModel(BaseModel):
    booking_id: str
    amount: float
    status: str = "success"
    payment_time: datetime = datetime.utcnow()