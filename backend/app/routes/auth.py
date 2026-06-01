"""Authentication routes — register & login (JWT)."""

from __future__ import annotations

import datetime

import bcrypt
import jwt
from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import LoginRequest, RegisterRequest
from config import SECRET_KEY

router = APIRouter(prefix="/api", tags=["auth"])


def _hash(pwd: str) -> str:
    return bcrypt.hashpw(pwd.encode(), bcrypt.gensalt()).decode()


def _verify(pwd: str, hashed: str) -> bool:
    return bcrypt.checkpw(pwd.encode(), hashed.encode())


def _token(user_id: int) -> str:
    return jwt.encode(
        {
            "sub": str(user_id),
            "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7),
        },
        SECRET_KEY,
        algorithm="HS256",
    )


@router.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter_by(email=data.email).first()
    if not user or not _verify(data.password, user.password):
        return JSONResponse(status_code=401, content={"message": "Identifiants incorrects."})
    return {
        "token": _token(user.id),
        "user": {"id": user.id, "name": user.name, "email": user.email},
    }


@router.post("/register")
def register(data: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter_by(email=data.email).first():
        return JSONResponse(
            status_code=422,
            content={"errors": {"email": ["Email déjà utilisé."]}},
        )
    user = User(name=data.name, email=data.email, password=_hash(data.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return {
        "token": _token(user.id),
        "user": {"id": user.id, "name": user.name, "email": user.email},
    }
