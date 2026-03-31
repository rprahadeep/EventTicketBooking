from bson import ObjectId
from app.core.database import db

async def create_event(event_data: dict):
    result = await db.events.insert_one(event_data)
    return str(result.inserted_id)

async def get_all_events():
    return await db.events.find().to_list(length=100)

async def get_event_by_id(event_id: str):
    return await db.events.find_one({"_id": ObjectId(event_id)})

async def update_event(event_id: str, update_data: dict):
    await db.events.update_one({"_id": ObjectId(event_id)}, {"$set": update_data})

async def delete_event(event_id: str):
    await db.events.delete_one({"_id": ObjectId(event_id)})