from datetime import datetime, timedelta

from app.services import event_service


async def seed_events(organizer_id: str) -> list[str]:
    sample_events = [
        {
            "title": "Jazz Night",
            "venue": "Main Hall",
            "date": datetime.utcnow() + timedelta(days=7),
            "total_seats": 50,
        },
        {
            "title": "Tech Conference",
            "venue": "Expo Center",
            "date": datetime.utcnow() + timedelta(days=14),
            "total_seats": 120,
        },
    ]
    event_ids = []
    for event in sample_events:
        event_ids.append(await event_service.create_event(event, organizer_id))
    return event_ids
