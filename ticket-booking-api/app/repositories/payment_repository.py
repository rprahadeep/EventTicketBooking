from bson import ObjectId
from app.core.database import db

async def create_payment(payment_data: dict):
    result = await db.payments.insert_one(payment_data)
    return str(result.inserted_id)

async def get_payment_by_id(payment_id: str):
    return await db.payments.find_one({"_id": ObjectId(payment_id)})

async def get_revenue_stats():
    pipeline = [
        {"$match": {"status": "success"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}}
    ]
    result = await db.payments.aggregate(pipeline).to_list(length=1)
    return result[0] if result else {"total": 0, "count": 0}