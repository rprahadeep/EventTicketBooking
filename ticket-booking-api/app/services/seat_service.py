import redis.asyncio as aioredis
from app.repositories import seat_repository
from app.core.config import settings
from fastapi import HTTPException

redis_client = aioredis.Redis(host=settings.REDIS_HOST, port=settings.REDIS_PORT, decode_responses=True)

async def get_seats(event_id: str):
    seats = await seat_repository.get_seats_by_event(event_id)
    for s in seats:
        s["id"] = str(s.pop("_id"))
    return seats

async def lock_seats(event_id: str, seat_numbers: list, user_id: str):
    for seat in seat_numbers:
        key = f"lock:{event_id}:{seat}"
        existing = await redis_client.get(key)
        if existing and existing != user_id:
            raise HTTPException(status_code=409, detail=f"Seat {seat} already locked")
    for seat in seat_numbers:
        key = f"lock:{event_id}:{seat}"
        await redis_client.set(key, user_id, ex=300)
    return {"locked": seat_numbers}

async def release_seats(event_id: str, seat_numbers: list, user_id: str):
    for seat in seat_numbers:
        key = f"lock:{event_id}:{seat}"
        await redis_client.delete(key)
    return {"released": seat_numbers}