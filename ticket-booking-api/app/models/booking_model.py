from pydantic import BaseModel
from datetime import datetime
from typing import List

class BookingModel(BaseModel):
    user_id: str
    event_id: str
    seat_numbers: List[str]
    status: str = "pending"
    created_at: datetime = datetime.utcnow()