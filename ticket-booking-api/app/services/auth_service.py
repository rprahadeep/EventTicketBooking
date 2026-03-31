from app.repositories import user_repository
from app.core.security import hash_password, verify_password, create_access_token
from fastapi import HTTPException, status

async def register_user(email: str, password: str, role: str):
    existing = await user_repository.find_user_by_email(email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = await user_repository.create_user({
        "email": email,
        "password": hash_password(password),
        "role": role
    })
    return {"id": user_id, "email": email, "role": role}

async def login_user(email: str, password: str):
    user = await user_repository.find_user_by_email(email)
    if not user or not verify_password(password, user["password"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    token = create_access_token({"sub": str(user["_id"]), "role": user["role"]})
    return {"access_token": token, "token_type": "bearer"}