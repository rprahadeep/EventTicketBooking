from pydantic import BaseModel

class SeatModel(BaseModel):
    event_id: str
    seat_number: str
    status: str = "available"