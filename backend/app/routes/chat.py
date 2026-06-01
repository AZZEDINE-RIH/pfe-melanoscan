"""Clinical assistant chat — real-time Google Gemini with analysis context."""

from __future__ import annotations

from typing import Optional

import google.generativeai as genai
from fastapi import APIRouter, Depends, HTTPException
from google.api_core import exceptions as google_exceptions
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_optional_user
from app.models import Analysis, User
from app.schemas import ChatRequest, ChatResponse
from config import CLASS_FULLNAMES, logger, settings

router = APIRouter(prefix="/api", tags=["chat"])

# gemini-1.5-flash was retired; keep fallbacks for older env configs.
GEMINI_MODEL_FALLBACKS = (
    "gemini-2.5-flash",
    "gemini-flash-latest",
    "gemini-2.0-flash",
)

if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)


def _model_candidates() -> list[str]:
    primary = (settings.GEMINI_MODEL or "").strip()
    ordered = [primary, *GEMINI_MODEL_FALLBACKS] if primary else list(GEMINI_MODEL_FALLBACKS)
    seen: set[str] = set()
    unique: list[str] = []
    for name in ordered:
        if name and name not in seen:
            seen.add(name)
            unique.append(name)
    return unique


def _confidence_percent(analysis: Analysis) -> float:
    raw = float(analysis.confidence)
    return round(raw * 100, 2) if raw <= 1.0 else round(raw, 2)


def _build_clinical_system_instruction(analysis: Analysis) -> str:
    predicted = analysis.predicted_class.strip().lower()
    fullname = CLASS_FULLNAMES.get(predicted, predicted)
    confidence_pct = _confidence_percent(analysis)

    return (
        "You are MelanoScanAI, an expert clinical dermatologist assistant. "
        "You are helping a user/doctor interpret their skin lesion analysis.\n\n"
        f"[CURRENT CLINICAL DATA]: Patient Age: {analysis.patient_age}, "
        f"Sex: {analysis.patient_sex}, Location: {analysis.lesion_localization}. "
        f"AI Model Detected: {predicted} ({fullname}) with {confidence_pct}% confidence.\n\n"
        "Instructions: Be highly professional, accurate, and empathetic. "
        "Answer the user's message based on this clinical context. "
        "Always mention that this is an AI-assisted support tool and they should "
        "consult their doctor for final clinical validation. "
        "Respond in French unless the user writes in another language."
    )


def _build_general_system_instruction() -> str:
    return (
        "You are MelanoScanAI, a helpful dermatology assistant for the MelanoScan platform. "
        "Provide clear, evidence-informed educational guidance about skin lesions, "
        "the ABCDE criteria, sun protection, and when to consult a dermatologist. "
        "Do not provide definitive diagnoses without a specific analysis context. "
        "Always remind users that your output is AI-assisted support and does not replace "
        "a qualified dermatologist. Respond in French unless the user writes in another language."
    )


def _to_gemini_history(history: list[dict[str, str]]) -> list[dict]:
    """Convert frontend history to Gemini chat history."""
    gemini_history: list[dict] = []
    for item in history:
        role = item.get("role", "user")
        content = (item.get("content") or "").strip()
        if not content:
            continue
        gemini_role = "model" if role == "assistant" else "user"
        gemini_history.append({"role": gemini_role, "parts": [content]})

    # Gemini requires history to start with a user turn.
    while gemini_history and gemini_history[0]["role"] == "model":
        gemini_history.pop(0)

    return gemini_history


def _call_gemini_model(
    model_name: str,
    message: str,
    system_instruction: str,
    gemini_history: list[dict],
) -> str:
    model = genai.GenerativeModel(
        model_name=model_name,
        system_instruction=system_instruction,
    )

    if gemini_history:
        chat = model.start_chat(history=gemini_history)
        response = chat.send_message(message)
    else:
        response = model.generate_content(message)

    reply = (response.text or "").strip()
    if not reply:
        raise ValueError("Gemini returned an empty response")
    return reply


def _generate_gemini_reply(
    message: str,
    system_instruction: str,
    history: Optional[list[dict[str, str]]] = None,
) -> str:
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=503,
            detail={
                "message": (
                    "GEMINI_API_KEY non configurée. "
                    "Ajoutez votre clé Google AI dans backend/.env puis redémarrez le serveur."
                )
            },
        )

    gemini_history = _to_gemini_history(history or [])
    errors: list[str] = []

    for model_name in _model_candidates():
        try:
            reply = _call_gemini_model(model_name, message, system_instruction, gemini_history)
            if model_name != settings.GEMINI_MODEL:
                logger.info("Gemini fallback model used: %s", model_name)
            return reply
        except HTTPException:
            raise
        except (
            google_exceptions.NotFound,
            google_exceptions.ResourceExhausted,
            ValueError,
        ) as exc:
            logger.warning("Gemini model %s unavailable: %s", model_name, exc)
            errors.append(f"{model_name}: {exc}")
            continue
        except Exception as exc:
            logger.error("Gemini API error (%s): %s", model_name, exc, exc_info=True)
            errors.append(f"{model_name}: {exc}")
            continue

    raise HTTPException(
        status_code=502,
        detail={
            "message": (
                "Service Gemini indisponible. Vérifiez GEMINI_API_KEY et GEMINI_MODEL "
                f"dans backend/.env. Détails : {' | '.join(errors[-2:])}"
            )
        },
    )


@router.post("/chat", response_model=ChatResponse)
def clinical_chat(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    """
    Real-time clinical assistant powered by Google Gemini.

    - With analysis_id: loads the analysis from MySQL (must belong to the logged-in user)
      and injects clinical context into the Gemini system instruction.
    - Without analysis_id: general dermatology assistant (no patient-specific context).
    """
    message = request.resolved_message()
    if not message:
        raise HTTPException(status_code=422, detail="message ou question requis.")

    analysis: Optional[Analysis] = None

    if request.analysis_id is not None:
        if current_user is None:
            raise HTTPException(
                status_code=401,
                detail={"message": "Authentification requise pour discuter d'une analyse."},
            )
        analysis = (
            db.query(Analysis)
            .filter(
                Analysis.id == request.analysis_id,
                Analysis.user_id == current_user.id,
            )
            .first()
        )
        if analysis is None:
            raise HTTPException(
                status_code=404,
                detail={
                    "message": f"Analyse #{request.analysis_id} introuvable ou accès refusé."
                },
            )

    history = [{"role": h.role, "content": h.content} for h in (request.history or [])]

    if analysis is not None:
        system_instruction = _build_clinical_system_instruction(analysis)
    else:
        system_instruction = _build_general_system_instruction()

    reply = _generate_gemini_reply(message, system_instruction, history)

    return ChatResponse(
        reply=reply,
        analysis_id=analysis.id if analysis else None,
        context_loaded=analysis is not None,
    )
