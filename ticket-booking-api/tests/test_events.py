import asyncio
from unittest.mock import AsyncMock

import pytest
from fastapi import HTTPException

from app.services import event_service


def test_create_event_creates_event_and_seats(monkeypatch):
    create_event_mock = AsyncMock(return_value="event-123")
    create_seats_mock = AsyncMock()
    monkeypatch.setattr(event_service.event_repository, "create_event", create_event_mock)
    monkeypatch.setattr(event_service.seat_repository, "create_seats", create_seats_mock)

    payload = {
        "title": "Concert",
        "venue": "Arena",
        "date": "2026-04-01T18:00:00",
        "total_seats": 12,
    }

    result = asyncio.run(event_service.create_event(payload.copy(), "org-1"))

    assert result == "event-123"
    create_event_mock.assert_awaited_once()
    stored_payload = create_event_mock.await_args.args[0]
    assert stored_payload["organizer_id"] == "org-1"
    create_seats_mock.assert_awaited_once()
    seats = create_seats_mock.await_args.args[0]
    assert len(seats) == 12
    assert seats[0]["seat_number"] == "A1"
    assert seats[-1]["seat_number"] == "B2"


def test_update_event_rejects_non_owner(monkeypatch):
    monkeypatch.setattr(
        event_service.event_repository,
        "get_event_by_id",
        AsyncMock(return_value={"_id": "event-1", "organizer_id": "other-user"}),
    )

    with pytest.raises(HTTPException) as exc_info:
        asyncio.run(event_service.update_event("event-1", {"title": "Updated"}, "org-1"))

    assert exc_info.value.status_code == 403
    assert exc_info.value.detail == "Not your event"
