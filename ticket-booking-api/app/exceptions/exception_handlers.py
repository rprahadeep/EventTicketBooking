from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.exceptions.custom_exceptions import TicketBookingError


async def ticket_booking_error_handler(_: Request, exc: TicketBookingError):
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})


def register_exception_handlers(app: FastAPI) -> None:
    app.add_exception_handler(TicketBookingError, ticket_booking_error_handler)
