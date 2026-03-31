from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

class UserModel(BaseModel):
    email: EmailStr
    password: str
    role: str = "customer"
    created_at: datetime = datetime.utcnow()