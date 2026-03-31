from fastapi import APIRouter

from app.controllers import auth_controller
from app.schemas.auth_schema import LoginRequest, RegisterRequest

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register")
async def register(body: RegisterRequest):
    return await auth_controller.register(body)


@router.post("/login")
async def login(body: LoginRequest):
    return await auth_controller.login(body)


@router.get("/me")
async def me(user: auth_controller.CurrentUserDep):
    return await auth_controller.me(user)
