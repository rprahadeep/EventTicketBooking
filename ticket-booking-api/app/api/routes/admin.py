from fastapi import APIRouter

from app.controllers import admin_controller

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/users")
async def get_users(admin: admin_controller.AdminDep):
    return await admin_controller.get_users(admin)


@router.delete("/users/{user_id}")
async def delete_user(user_id: str, admin: admin_controller.AdminDep):
    return await admin_controller.delete_user(user_id, admin)


@router.get("/reports")
async def revenue_report(admin: admin_controller.AdminDep):
    return await admin_controller.revenue_report(admin)
