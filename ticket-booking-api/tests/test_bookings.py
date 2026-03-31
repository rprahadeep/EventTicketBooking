import asyncio
from unittest.mock import AsyncMock

import pytest
from fastapi import HTTPException

from app.services import booking_service


def test_create_booking_locks_selected_seats(monkeypatch):
    create_booking_mock = AsyncMock(return_value="booking-123")
    update_seats_mock = AsyncMock()
    monkeypatch.setattr(booking_service.booking_repository, "create_booking", create_booking_mock)
    monkeypatch.setattr(booking_service.seat_repository, "bulk_update_seat_status", update_seats_mock)

    result = asyncio.run(booking_service.create_booking("user-1", "event-1", ["A1", "A2"]))

    assert result == "booking-123"
    create_booking_mock.assert_awaited_once()
    booking_payload = create_booking_mock.await_args.args[0]
    assert booking_payload["user_id"] == "user-1"
    assert booking_payload["event_id"] == "event-1"
    assert booking_payload["seat_numbers"] == ["A1", "A2"]
    update_seats_mock.assert_awaited_once_with("event-1", ["A1", "A2"], "locked")


def test_cancel_booking_rejects_other_users_booking(monkeypatch):
    monkeypatch.setattr(
        booking_service.booking_repository,
        "get_booking_by_id",
        AsyncMock(return_value={"_id": "booking-1", "user_id": "someone-else", "event_id": "event-1", "seat_numbers": ["A1"]}),
    )

    with pytest.raises(HTTPException) as exc_info:
        asyncio.run(booking_service.cancel_booking("booking-1", "user-1"))

    assert exc_info.value.status_code == 403
    assert exc_info.value.detail == "Not your booking"
