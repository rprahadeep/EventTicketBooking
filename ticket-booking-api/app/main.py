from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.exceptions.exception_handlers import register_exception_handlers
from app.middleware.logging_middleware import LoggingMiddleware

app = FastAPI(title="Ticket Booking API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(LoggingMiddleware)

app.include_router(api_router)
register_exception_handlers(app)

@app.get("/")
async def root():
    return {"message": "Ticket Booking API running"}
