from fastapi import APIRouter

from app.controllers import payment_controller
from app.schemas.payment_schema import PaymentRequest

router = APIRouter(prefix="/payments", tags=["Payments"])


@router.post("")
async def process_payment(body: PaymentRequest, user: payment_controller.CurrentUserDep):
    return await payment_controller.process_payment(body, user)


@router.get("/{payment_id}")
async def get_payment(payment_id: str, user: payment_controller.CurrentUserDep):
    return await payment_controller.get_payment(payment_id, user)
