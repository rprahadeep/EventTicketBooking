from app.repositories import event_repository, seat_repository
from fastapi import HTTPException

async def create_event(data: dict, organizer_id: str):
    data["organizer_id"] = organizer_id
    event_id = await event_repository.create_event(data)
    seats = [
        {"event_id": event_id, "seat_number": f"{chr(65 + i//10)}{(i%10)+1}", "status": "available"}
        for i in range(data["total_seats"])
    ]
    await seat_repository.create_seats(seats)
    return event_id

async def get_all_events():
    events = await event_repository.get_all_events()
    for e in events:
        e["id"] = str(e.pop("_id"))
    return events

async def update_event(event_id: str, data: dict, organizer_id: str):
    event = await event_repository.get_event_by_id(event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if event["organizer_id"] != organizer_id:
        raise HTTPException(status_code=403, detail="Not your event")
    await event_repository.update_event(event_id, data)

async def delete_event(event_id: str, organizer_id: str):
    event = await event_repository.get_event_by_id(event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if event["organizer_id"] != organizer_id:
        raise HTTPException(status_code=403, detail="Not your event")
    await event_repository.delete_event(event_id)