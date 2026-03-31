from typing import Annotated

from fastapi import Depends

from app.schemas.seat_schema import SeatLockRequest
from app.services import seat_service
from app.core.dependencies import get_current_user

CurrentUserDep = Annotated[dict, Depends(get_current_user)]


async def get_seats(event_id: str):
    return await seat_service.get_seats(event_id)


async def lock_seats(body: SeatLockRequest, user: CurrentUserDep):
    return await seat_service.lock_seats(body.event_id, body.seat_numbers, str(user["_id"]))


async def release_seats(body: SeatLockRequest, user: CurrentUserDep):
    return await seat_service.release_seats(body.event_id, body.seat_numbers, str(user["_id"]))
