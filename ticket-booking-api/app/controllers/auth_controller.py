from typing import Annotated

from fastapi import Depends

from app.schemas.auth_schema import RegisterRequest, LoginRequest
from app.services import auth_service
from app.core.dependencies import get_current_user

CurrentUserDep = Annotated[dict, Depends(get_current_user)]


async def register(body: RegisterRequest):
    return await auth_service.register_user(body.email, body.password, body.role)


async def login(body: LoginRequest):
    return await auth_service.login_user(body.email, body.password)


async def me(user: CurrentUserDep):
    return {"id": str(user["_id"]), "email": user["email"], "role": user["role"]}
