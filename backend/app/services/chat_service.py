"""
Context-aware clinical chat — LLM integration with analysis injection.
Supports Gemini, OpenAI, Ollama, and a rule-based fallback.
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from typing import Any, Optional

from app.models.orm import Analysis
from config import CLASS_FULLNAMES, CLINICAL_KNOWLEDGE, logger

LLM_PROVIDER = os.getenv("LLM_PROVIDER", "rule").strip().lower()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2")

MEDICAL_PERSONA = (
    "You are MelanoScan Clinical Assistant, a professional dermatology decision-support AI. "
    "You provide concise, evidence-informed guidance for clinicians reviewing dermoscopic analyses. "
    "Always remind users that your output does not replace a qualified dermatologist. "
    "Respond in French unless the user writes in another language. "
    "When clinical context is provided, tailor every answer to that specific patient case."
)

GENERAL_PERSONA = (
    "You are MelanoScan Clinical Assistant, a general dermatology AI helper. "
    "Provide educational guidance about skin lesions, ABCDE criteria, and when to seek specialist care. "
    "Respond in French unless the user writes in another language. "
    "Do not provide definitive diagnoses without an analysis context."
)


def build_analysis_context_block(analysis: Analysis) -> str:
    confidence_pct = round(float(analysis.confidence) * 100, 2)
    fullname = CLASS_FULLNAMES.get(analysis.predicted_class, analysis.predicted_class)
    return (
        f"[CLINICAL CONTEXT: Patient Age: {analysis.patient_age}, "
        f"Sex: {analysis.patient_sex}, "
        f"Lesion Localization: {analysis.lesion_localization}. "
        f"AI Prediction: {analysis.predicted_class} ({fullname}) "
        f"with {confidence_pct}% confidence.]"
    )


def _urgency_for_class(class_code: str) -> str:
    return CLINICAL_KNOWLEDGE.get(class_code.lower(), {}).get("urgency", "ROUTINE")


def _rule_based_answer(message: str, detected_class: str, context_block: Optional[str]) -> str:
    """Deterministic fallback using CLINICAL_KNOWLEDGE when no LLM API is configured."""
    detected = detected_class.strip().lower()
    question = message.strip().lower()
    info = CLINICAL_KNOWLEDGE.get(detected, {})
    protocol = info.get("protocol", "Consulter un dermatologue qualifie.")
    description = info.get("description", "Pathologie cutanee detectee.")
    urgency = info.get("urgency", "ROUTINE")
    prefix = f"{context_block}\n\n" if context_block else ""

    if any(kw in question for kw in ["protocole", "traitement", "conduite", "prise en charge", "faire"]):
        body = f"Protocole recommande pour {detected.upper()} : {protocol}"
    elif any(kw in question for kw in ["description", "qu'est", "c'est quoi", "definition", "quoi"]):
        body = f"Description : {description}"
    else:
        body = (
            f"Analyse clinique ({CLASS_FULLNAMES.get(detected, detected)}). "
            f"Priorite : {urgency}. Protocole : {protocol}"
        )

    if not context_block:
        body = (
            "Je suis en mode assistant general (aucune analyse patient chargee). "
            + body
        )

    return prefix + body


def _http_post_json(url: str, payload: dict, headers: Optional[dict] = None) -> dict:
    data = json.dumps(payload).encode("utf-8")
    req_headers = {"Content-Type": "application/json", **(headers or {})}
    request = urllib.request.Request(url, data=data, headers=req_headers, method="POST")
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.loads(response.read().decode("utf-8"))


def _history_to_gemini_contents(history: list[dict[str, str]], message: str) -> list[dict]:
    contents = []
    for item in history:
        role = "model" if item.get("role") == "assistant" else "user"
        contents.append({"role": role, "parts": [{"text": item.get("content", "")}]})
    contents.append({"role": "user", "parts": [{"text": message}]})
    return contents


def _call_gemini(system_instruction: str, message: str, history: list[dict[str, str]]) -> str:
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}"
        f":generateContent?key={GEMINI_API_KEY}"
    )
    payload = {
        "system_instruction": {"parts": [{"text": system_instruction}]},
        "contents": _history_to_gemini_contents(history, message),
        "generationConfig": {"temperature": 0.4, "maxOutputTokens": 1024},
    }
    result = _http_post_json(url, payload)
    candidates = result.get("candidates") or []
    if not candidates:
        raise RuntimeError("Gemini returned no candidates")
    parts = candidates[0].get("content", {}).get("parts") or []
    return parts[0].get("text", "").strip()


def _call_openai(system_instruction: str, message: str, history: list[dict[str, str]]) -> str:
    messages = [{"role": "system", "content": system_instruction}]
    for item in history:
        role = "assistant" if item.get("role") == "assistant" else "user"
        messages.append({"role": role, "content": item.get("content", "")})
    messages.append({"role": "user", "content": message})

    result = _http_post_json(
        "https://api.openai.com/v1/chat/completions",
        {"model": OPENAI_MODEL, "messages": messages, "temperature": 0.4, "max_tokens": 1024},
        headers={"Authorization": f"Bearer {OPENAI_API_KEY}"},
    )
    return result["choices"][0]["message"]["content"].strip()


def _call_ollama(system_instruction: str, message: str, history: list[dict[str, str]]) -> str:
    messages = [{"role": "system", "content": system_instruction}]
    for item in history:
        role = "assistant" if item.get("role") == "assistant" else "user"
        messages.append({"role": role, "content": item.get("content", "")})
    messages.append({"role": "user", "content": message})

    result = _http_post_json(
        f"{OLLAMA_BASE_URL.rstrip('/')}/api/chat",
        {"model": OLLAMA_MODEL, "messages": messages, "stream": False},
    )
    return result.get("message", {}).get("content", "").strip()


def generate_clinical_reply(
    message: str,
    *,
    detected_class: str = "nv",
    context_block: Optional[str] = None,
    history: Optional[list[dict[str, str]]] = None,
) -> tuple[str, str]:
    """
    Returns (answer_text, urgency_label).
    Falls back to rule-based logic if LLM call fails or is not configured.
    """
    history = history or []
    system_instruction = MEDICAL_PERSONA if context_block else GENERAL_PERSONA
    if context_block:
        system_instruction = f"{system_instruction}\n\n{context_block}"

    provider = LLM_PROVIDER
    try:
        if provider == "gemini" and GEMINI_API_KEY:
            answer = _call_gemini(system_instruction, message, history)
        elif provider == "openai" and OPENAI_API_KEY:
            answer = _call_openai(system_instruction, message, history)
        elif provider == "ollama":
            answer = _call_ollama(system_instruction, message, history)
        else:
            return _rule_based_answer(message, detected_class, context_block), _urgency_for_class(detected_class)

        if not answer:
            raise RuntimeError("Empty LLM response")
        return answer, _urgency_for_class(detected_class)

    except (urllib.error.URLError, urllib.error.HTTPError, RuntimeError, KeyError, IndexError) as exc:
        logger.warning("LLM indisponible (%s) — fallback rule-based : %s", provider, exc)
        return _rule_based_answer(message, detected_class, context_block), _urgency_for_class(detected_class)
