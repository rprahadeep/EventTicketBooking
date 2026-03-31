from bson import ObjectId
from app.core.database import db

async def create_booking(booking_data: dict):
    result = await db.bookings.insert_one(booking_data)
    return str(result.inserted_id)

async def get_booking_by_id(booking_id: str):
    return await db.bookings.find_one({"_id": ObjectId(booking_id)})

async def get_bookings_by_user(user_id: str):
    return await db.bookings.find({"user_id": user_id}).to_list(length=100)

async def update_booking_status(booking_id: str, status: str):
    await db.bookings.update_one(
        {"_id": ObjectId(booking_id)},
        {"$set": {"status": status}}
    )