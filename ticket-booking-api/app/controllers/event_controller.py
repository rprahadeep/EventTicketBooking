from typing import Annotated

from fastapi import Depends

from app.schemas.event_schema import EventCreate
from app.services import event_service
from app.core.dependencies import require_role

OrganizerDep = Annotated[dict, Depends(require_role("organizer"))]


async def list_events():
    return await event_service.get_all_events()


async def create_event(body: EventCreate, user: OrganizerDep):
    return await event_service.create_event(body.model_dump(), str(user["_id"]))


async def update_event(event_id: str, body: EventCreate, user: OrganizerDep):
    await event_service.update_event(event_id, body.model_dump(), str(user["_id"]))
    return {"message": "Updated"}


async def delete_event(event_id: str, user: OrganizerDep):
    await event_service.delete_event(event_id, str(user["_id"]))
    return {"message": "Deleted"}
