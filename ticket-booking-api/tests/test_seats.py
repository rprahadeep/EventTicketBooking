import asyncio
from unittest.mock import AsyncMock

import pytest
from fastapi import HTTPException

from app.services import seat_service


def test_get_seats_returns_stringified_ids(monkeypatch):
    monkeypatch.setattr(
        seat_service.seat_repository,
        "get_seats_by_event",
        AsyncMock(return_value=[{"_id": 1, "seat_number": "A1", "status": "available"}]),
    )

    result = asyncio.run(seat_service.get_seats("event-1"))

    assert result == [{"id": "1", "seat_number": "A1", "status": "available"}]


def test_lock_seats_rejects_seat_locked_by_another_user(monkeypatch):
    redis_get = AsyncMock(return_value="another-user")
    monkeypatch.setattr(seat_service.redis_client, "get", redis_get)

    with pytest.raises(HTTPException) as exc_info:
        asyncio.run(seat_service.lock_seats("event-1", ["A1"], "current-user"))

    assert exc_info.value.status_code == 409
    assert exc_info.value.detail == "Seat A1 already locked"
