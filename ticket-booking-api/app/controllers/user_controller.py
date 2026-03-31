from typing import Annotated

from fastapi import Depends

from app.core.dependencies import get_current_user
from app.services import user_service

CurrentUserDep = Annotated[dict, Depends(get_current_user)]


async def get_me(user: CurrentUserDep):
    return await user_service.get_user_profile(str(user["_id"]))
