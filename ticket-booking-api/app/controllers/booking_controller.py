from typing import Annotated

from fastapi import Depends

from app.schemas.booking_schema import BookingCreate
from app.services import booking_service
from app.core.dependencies import get_current_user, require_role

CurrentUserDep = Annotated[dict, Depends(get_current_user)]
CustomerDep = Annotated[dict, Depends(require_role("customer"))]


async def create_booking(body: BookingCreate, user: CustomerDep):
    booking_id = await booking_service.create_booking(str(user["_id"]), body.event_id, body.seat_numbers)
    return {"booking_id": booking_id}


async def confirm_booking(booking_id: str, user: CustomerDep):
    await booking_service.confirm_booking(booking_id)
    return {"message": "Confirmed"}


async def cancel_booking(booking_id: str, user: CurrentUserDep):
    await booking_service.cancel_booking(booking_id, str(user["_id"]))
    return {"message": "Cancelled"}


async def my_bookings(user: CurrentUserDep):
    return await booking_service.get_my_bookings(str(user["_id"]))
