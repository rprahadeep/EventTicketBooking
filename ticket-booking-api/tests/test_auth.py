import asyncio
from unittest.mock import AsyncMock

import pytest
from fastapi import HTTPException

from app.services import auth_service


def test_register_user_creates_account(monkeypatch):
    monkeypatch.setattr(auth_service.user_repository, "find_user_by_email", AsyncMock(return_value=None))
    monkeypatch.setattr(auth_service.user_repository, "create_user", AsyncMock(return_value="user-123"))
    monkeypatch.setattr(auth_service, "hash_password", lambda password: f"hashed::{password}")

    result = asyncio.run(auth_service.register_user("user@example.com", "secret", "customer"))

    assert result == {"id": "user-123", "email": "user@example.com", "role": "customer"}
    auth_service.user_repository.create_user.assert_awaited_once_with(
        {"email": "user@example.com", "password": "hashed::secret", "role": "customer"}
    )


def test_login_user_rejects_invalid_credentials(monkeypatch):
    monkeypatch.setattr(
        auth_service.user_repository,
        "find_user_by_email",
        AsyncMock(return_value={"_id": "abc", "email": "user@example.com", "password": "stored", "role": "customer"}),
    )
    monkeypatch.setattr(auth_service, "verify_password", lambda plain, hashed: False)

    with pytest.raises(HTTPException) as exc_info:
        asyncio.run(auth_service.login_user("user@example.com", "wrong-password"))

    assert exc_info.value.status_code == 401
    assert exc_info.value.detail == "Invalid credentials"
