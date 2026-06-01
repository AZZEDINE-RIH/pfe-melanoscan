"""
Legacy entry point — uvicorn app.main:app
Prefer: python run.py  or  uvicorn run:app --reload
"""

from app.factory import create_app

app = create_app()

__all__ = ["app", "create_app"]
