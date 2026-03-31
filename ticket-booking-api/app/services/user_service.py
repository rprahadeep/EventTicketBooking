from fastapi import HTTPException

from app.repositories import user_repository


async def get_user_profile(user_id: str):
    user = await user_repository.find_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user["id"] = str(user.pop("_id"))
    user.pop("password", None)
    return user
