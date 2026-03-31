from typing import Annotated

from fastapi import Depends

from app.schemas.payment_schema import PaymentRequest
from app.services import payment_service
from app.core.dependencies import get_current_user

CurrentUserDep = Annotated[dict, Depends(get_current_user)]


async def process_payment(body: PaymentRequest, user: CurrentUserDep):
    payment_id = await payment_service.process_payment(body.booking_id, body.amount)
    return {"payment_id": payment_id}


async def get_payment(payment_id: str, user: CurrentUserDep):
    return await payment_service.get_payment_status(payment_id)
