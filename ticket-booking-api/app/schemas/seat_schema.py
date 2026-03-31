from pydantic import BaseModel
from typing import List

class SeatLockRequest(BaseModel):
    event_id: str
    seat_numbers: List[str]