from typing import Annotated

from fastapi import Depends

from app.repositories import user_repository, payment_repository
from app.core.dependencies import require_role

AdminDep = Annotated[dict, Depends(require_role("admin"))]


async def get_users(admin: AdminDep):
    users = await user_repository.get_all_users()
    for u in users:
        u["id"] = str(u.pop("_id"))
        u.pop("password", None)
    return users


async def delete_user(user_id: str, admin: AdminDep):
    await user_repository.delete_user(user_id)
    return {"message": "Deleted"}


async def revenue_report(admin: AdminDep):
    return await payment_repository.get_revenue_stats()
