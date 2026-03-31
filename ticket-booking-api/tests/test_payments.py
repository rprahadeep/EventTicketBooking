import asyncio
from unittest.mock import AsyncMock

from app.services import payment_service


def test_process_payment_persists_payment_and_confirms_booking(monkeypatch):
    create_payment_mock = AsyncMock(return_value="payment-123")
    confirm_booking_mock = AsyncMock()
    monkeypatch.setattr(payment_service.payment_repository, "create_payment", create_payment_mock)
    monkeypatch.setattr(payment_service, "confirm_booking", confirm_booking_mock)

    result = asyncio.run(payment_service.process_payment("booking-1", 99.5))

    assert result == "payment-123"
    create_payment_mock.assert_awaited_once()
    payload = create_payment_mock.await_args.args[0]
    assert payload["booking_id"] == "booking-1"
    assert payload["amount"] == 99.5
    assert payload["status"] == "success"
    confirm_booking_mock.assert_awaited_once_with("booking-1")


def test_get_payment_status_stringifies_id(monkeypatch):
    monkeypatch.setattr(
        payment_service.payment_repository,
        "get_payment_by_id",
        AsyncMock(return_value={"_id": 42, "booking_id": "booking-1", "status": "success"}),
    )

    result = asyncio.run(payment_service.get_payment_status("payment-1"))

    assert result == {"id": "42", "booking_id": "booking-1", "status": "success"}
