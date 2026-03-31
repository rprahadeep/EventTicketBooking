from pydantic import BaseModel
from typing import List

class BookingCreate(BaseModel):
    event_id: str
    seat_numbers: List[str]

class BookingResponse(BaseModel):
    id: str
    event_id: str
    seat_numbers: List[str]
    status: str