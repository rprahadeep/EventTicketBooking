from fastapi import APIRouter

from app.controllers import seat_controller
from app.schemas.seat_schema import SeatLockRequest

router = APIRouter(tags=["Seats"])


@router.get("/events/{event_id}/seats")
async def get_seats(event_id: str):
    return await seat_controller.get_seats(event_id)


@router.post("/seats/lock")
async def lock_seats(body: SeatLockRequest, user: seat_controller.CurrentUserDep):
    return await seat_controller.lock_seats(body, user)


@router.post("/seats/release")
async def release_seats(body: SeatLockRequest, user: seat_controller.CurrentUserDep):
    return await seat_controller.release_seats(body, user)
