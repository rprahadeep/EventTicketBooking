from bson import ObjectId
from app.core.database import db

async def create_user(user_data: dict):
    result = await db.users.insert_one(user_data)
    return str(result.inserted_id)

async def find_user_by_email(email: str):
    return await db.users.find_one({"email": email})

async def find_user_by_id(user_id: str):
    return await db.users.find_one({"_id": ObjectId(user_id)})

async def get_all_users():
    users = await db.users.find().to_list(length=100)
    return users

async def delete_user(user_id: str):
    await db.users.delete_one({"_id": ObjectId(user_id)})