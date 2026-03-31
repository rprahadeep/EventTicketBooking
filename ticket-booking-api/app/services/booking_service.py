from app.repositories import booking_repository, seat_repository
from fastapi import HTTPException
from datetime import datetime

async def create_booking(user_id: str, event_id: str, seat_numbers: list):
    booking_id = await booking_repository.create_booking({
        "user_id": user_id,
        "event_id": event_id,
        "seat_numbers": seat_numbers,
        "status": "pending",
        "created_at": datetime.utcnow()
    })
    await seat_repository.bulk_update_seat_status(event_id, seat_numbers, "locked")
    return booking_id

async def confirm_booking(booking_id: str):
    booking = await booking_repository.get_booking_by_id(booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    await booking_repository.update_booking_status(booking_id, "confirmed")
    await seat_repository.bulk_update_seat_status(
        booking["event_id"], booking["seat_numbers"], "booked"
    )

async def cancel_booking(booking_id: str, user_id: str):
    booking = await booking_repository.get_booking_by_id(booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking["user_id"] != user_id:
        raise HTTPException(status_code=403, detail="Not your booking")
    await booking_repository.update_booking_status(booking_id, "cancelled")
    await seat_repository.bulk_update_seat_status(
        booking["event_id"], booking["seat_numbers"], "available"
    )

async def get_my_bookings(user_id: str):
    bookings = await booking_repository.get_bookings_by_user(user_id)
    for b in bookings:
        b["id"] = str(b.pop("_id"))
    return bookings