from fastapi import APIRouter

from app.controllers import event_controller
from app.schemas.event_schema import EventCreate

router = APIRouter(prefix="/events", tags=["Events"])


@router.get("")
async def list_events():
    return await event_controller.list_events()


@router.post("")
async def create_event(body: EventCreate, user: event_controller.OrganizerDep):
    return await event_controller.create_event(body, user)


@router.put("/{event_id}")
async def update_event(event_id: str, body: EventCreate, user: event_controller.OrganizerDep):
    return await event_controller.update_event(event_id, body, user)


@router.delete("/{event_id}")
async def delete_event(event_id: str, user: event_controller.OrganizerDep):
    return await event_controller.delete_event(event_id, user)
