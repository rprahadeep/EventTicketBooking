from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class EventModel(BaseModel):
    title: str
    venue: str
    date: datetime
    organizer_id: str
    total_seats: int