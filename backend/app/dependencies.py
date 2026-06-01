"""Shared FastAPI dependencies (JWT auth)."""

from __future__ import annotations

from typing import Optional

import jwt
from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from config import SECRET_KEY


def _decode_user_id(authorization: str | None) -> Optional[int]:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    if not token or token.lower() in ("null", "undefined"):
        return None
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return int(payload["sub"])
    except Exception:
        return None


def get_current_user(
    authorization: str | None = Header(None, alias="Authorization"),
    db: Session = Depends(get_db),
) -> User:
    """Resolve the logged-in user from a Bearer JWT (issued by /api/login)."""
    user_id = _decode_user_id(authorization)
    if user_id is None:
        raise HTTPException(status_code=401, detail={"message": "Non authentifié."})

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail={"message": "Utilisateur introuvable."})
    return user


def get_optional_user(
    authorization: str | None = Header(None, alias="Authorization"),
    db: Session = Depends(get_db),
) -> Optional[User]:
    """Return authenticated user or None (for optional-auth endpoints)."""
    user_id = _decode_user_id(authorization)
    if user_id is None:
        return None
    return db.query(User).filter(User.id == user_id).first()
