"""Public scientific articles catalog — no authentication required."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Query

from app.data.scientific_articles import SCIENTIFIC_ARTICLES
from app.schemas import ArticleItem, ArticlesListResponse

router = APIRouter(prefix="/api", tags=["articles"])


@router.get("/articles", response_model=ArticlesListResponse)
def list_scientific_articles(
    q: Optional[str] = Query(None, description="Filter by name, severity, or keyword"),
    severity: Optional[str] = Query(None, description="Filter by severity label (e.g. Maligne, Bénigne)"),
):
    """
    Return curated scientific documentation for all 7 MelanoScan lesion classes.
    Public endpoint — no JWT required.
    """
    items = [ArticleItem(**article) for article in SCIENTIFIC_ARTICLES]

    if severity:
        needle = severity.strip().lower()
        items = [a for a in items if needle in a.severity.lower()]

    if q:
        needle = q.strip().lower()
        items = [
            a
            for a in items
            if needle in a.name_fr.lower()
            or needle in a.name_en.lower()
            or needle in a.severity.lower()
            or needle in a.class_code.lower()
            or any(needle in kw.lower() for kw in a.keywords)
        ]

    return ArticlesListResponse(count=len(items), articles=items)
