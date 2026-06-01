"""
Legacy entry point — keeps `uvicorn main:app` working from the backend/ directory.
Prefer: python run.py  or  uvicorn run:app --reload
"""

from run import app

__all__ = ["app"]
