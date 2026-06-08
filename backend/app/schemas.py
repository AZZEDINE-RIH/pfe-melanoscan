"""Pydantic request/response schemas."""

from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str


class ReportRequest(BaseModel):
    predicted_class: str
    confidence: float
    probabilities: dict
    age: float
    sex: str
    localization: str
    image_filename: str = ""


class ChatHistoryMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    message: Optional[str] = None
    question: Optional[str] = None  # legacy alias
    analysis_id: Optional[int] = None
    detected_class: Optional[str] = None
    history: Optional[list[ChatHistoryMessage]] = None
    mode: Optional[Literal["chat", "explanation"]] = "chat"  # "chat" = conversation normale, "explanation" = explication clinique auto-générée

    def resolved_message(self) -> str:
        return (self.message or self.question or "").strip()


class ChatResponse(BaseModel):
    reply: str
    analysis_id: Optional[int] = None
    context_loaded: bool = False


class ArticleItem(BaseModel):
    id: str
    class_code: str
    name_fr: str
    name_en: str
    severity: str
    severity_level: Literal["low", "medium", "high"]
    definition: str
    symptoms: list[str]
    prevention: list[str]
    keywords: list[str] = Field(default_factory=list)


class ArticlesListResponse(BaseModel):
    count: int
    articles: list[ArticleItem]
