from app.repositories import payment_repository
from app.services.booking_service import confirm_booking
from datetime import datetime

async def process_payment(booking_id: str, amount: float):
    payment_id = await payment_repository.create_payment({
        "booking_id": booking_id,
        "amount": amount,
        "status": "success",
        "payment_time": datetime.utcnow()
    })
    await confirm_booking(booking_id)
    return payment_id

async def get_payment_status(payment_id: str):
    payment = await payment_repository.get_payment_by_id(payment_id)
    if payment:
        payment["id"] = str(payment.pop("_id"))
    return payment