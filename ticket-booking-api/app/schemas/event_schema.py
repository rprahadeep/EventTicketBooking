from pydantic import BaseModel
from datetime import datetime

class EventCreate(BaseModel):
    title: str
    venue: str
    date: datetime
    total_seats: int

class EventResponse(BaseModel):
    id: str
    title: str
    venue: str
    date: datetime
    organizer_id: str
    total_seats: int