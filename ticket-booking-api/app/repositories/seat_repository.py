from bson import ObjectId
from app.core.database import db

async def create_seats(seats: list):
    await db.seats.insert_many(seats)

async def get_seats_by_event(event_id: str):
    return await db.seats.find({"event_id": event_id}).to_list(length=500)

async def update_seat_status(event_id: str, seat_number: str, status: str):
    await db.seats.update_one(
        {"event_id": event_id, "seat_number": seat_number},
        {"$set": {"status": status}}
    )

async def bulk_update_seat_status(event_id: str, seat_numbers: list, status: str):
    await db.seats.update_many(
        {"event_id": event_id, "seat_number": {"$in": seat_numbers}},
        {"$set": {"status": status}}
    )