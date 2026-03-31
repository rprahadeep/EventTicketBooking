from fastapi import APIRouter

from app.controllers import booking_controller
from app.schemas.booking_schema import BookingCreate

router = APIRouter(prefix="/bookings", tags=["Bookings"])


@router.post("")
async def create_booking(body: BookingCreate, user: booking_controller.CustomerDep):
    return await booking_controller.create_booking(body, user)


@router.put("/{booking_id}/confirm")
async def confirm_booking(booking_id: str, user: booking_controller.CustomerDep):
    return await booking_controller.confirm_booking(booking_id, user)


@router.delete("/{booking_id}")
async def cancel_booking(booking_id: str, user: booking_controller.CurrentUserDep):
    return await booking_controller.cancel_booking(booking_id, user)


@router.get("/my")
async def my_bookings(user: booking_controller.CurrentUserDep):
    return await booking_controller.my_bookings(user)
