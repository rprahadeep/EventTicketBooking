from fastapi import APIRouter

from app.controllers import user_controller

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me")
async def get_me(user: user_controller.CurrentUserDep):
    return await user_controller.get_me(user)
