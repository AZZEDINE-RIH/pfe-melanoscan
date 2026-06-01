"""
Legacy FastAPI routes (/api/health, /api/predict, /api/report).
Chat is served by app/routes/chat.py (context-aware, analysis_id support).
"""

from __future__ import annotations

import io
import os
from datetime import datetime

import numpy as np
import torch
import torch.nn.functional as F
from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile
from PIL import Image

from app.models.melanoscan import IMAGE_TRANSFORM
from app.schemas import ReportRequest
from app.services.report import generate_report_pdf
from app.services.tabular import build_tabular_vector
from config import (
    CLASS_FULLNAMES,
    CLASS_LABELS,
    DEVICE,
    LOCALIZATIONS,
    THRESHOLD,
    logger,
    resolve_model_path,
)

router = APIRouter(prefix="/api")


def _model_state(request: Request):
    model = getattr(request.app.state, "model", None)
    healthy = getattr(request.app.state, "model_healthy", False)
    checkpoint = getattr(request.app.state, "loaded_checkpoint_name", "")
    return model, healthy, checkpoint


@router.get("/health")
def health_check(request: Request):
    model, healthy, checkpoint = _model_state(request)
    return {
        "status": "operational" if healthy else "degraded",
        "model_loaded": model is not None,
        "model_healthy": healthy,
        "checkpoint_file": checkpoint or os.path.basename(resolve_model_path()),
        "device": str(DEVICE),
        "timestamp": datetime.utcnow().isoformat() + "Z",
    }


@router.post("/predict")
async def predict(
    request: Request,
    file: UploadFile = File(...),
    age: float = Form(...),
    sex: str = Form(...),
    localization: str = Form(...),
):
    model, healthy, checkpoint = _model_state(request)
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Modele non charge. Placez best_melanoscan_v11.pth dans le dossier backend/.",
        )
    if not healthy:
        raise HTTPException(
            status_code=503,
            detail=(
                f"Checkpoint invalide ou degeneré ({checkpoint or 'poids'}). "
                "Re-exportez le .pth depuis Kaggle (Balanced Acc > 85%%) et copiez "
                "encoder.pkl + scaler.pkl dans backend/models/."
            ),
        )

    sex_cleaned = sex.strip().lower()
    loc_cleaned = localization.strip().lower()

    if sex_cleaned not in ("male", "female", "unknown"):
        raise HTTPException(status_code=422, detail="sex doit etre : male, female ou unknown")
    if loc_cleaned not in LOCALIZATIONS:
        raise HTTPException(
            status_code=422,
            detail=f"localization doit etre l'une de : {', '.join(LOCALIZATIONS)}",
        )
    if not (0 <= age < 130):
        raise HTTPException(status_code=422, detail="age doit etre compris entre 0 et 129.")

    try:
        raw = await file.read()
        pil_image = Image.open(io.BytesIO(raw)).convert("RGB")
        img_tensor = IMAGE_TRANSFORM(pil_image).unsqueeze(0).to(DEVICE)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Image invalide : {exc}") from exc

    tab_tensor = build_tabular_vector(age, sex_cleaned, loc_cleaned).to(DEVICE)
    model.eval()

    with torch.no_grad():
        logits = model(img_tensor, tab_tensor)
        probs = F.softmax(logits, dim=1).squeeze(0).tolist()

    prob_dict = {label: round(prob, 6) for label, prob in zip(CLASS_LABELS, probs)}
    predicted_idx = int(np.argmax(probs))
    predicted_class = CLASS_LABELS[predicted_idx]
    top_prob = probs[predicted_idx]
    confidence = round(top_prob * 100, 2)

    if top_prob < THRESHOLD:
        logger.info(
            "Prediction rejetee (OOD) | confiance=%.2f%% < seuil=%.0f%% | device=%s",
            confidence,
            THRESHOLD * 100,
            DEVICE,
        )
        raise HTTPException(
            status_code=400,
            detail={
                "status": "rejected",
                "message": (
                    "Cette image ne semble pas correspondre a une lesion dermatologique valide. "
                    "Veuillez telecharger une image dermoscopique claire d'une lesion cutanee."
                ),
                "confidence": confidence,
                "threshold": THRESHOLD * 100,
            },
        )

    logger.info(
        "Prediction validee | classe=%s | confiance=%.2f%% | device=%s",
        predicted_class,
        confidence,
        DEVICE,
    )

    return {
        "predicted_class": predicted_class,
        "predicted_fullname": CLASS_FULLNAMES[predicted_class],
        "confidence": confidence,
        "probabilities": prob_dict,
        "metadata": {
            "age": age,
            "sex": sex_cleaned,
            "localization": loc_cleaned,
            "filename": file.filename,
        },
    }


@router.post("/report")
def generate_report(data: ReportRequest):
    return generate_report_pdf(data)


# Chat moved to app/routes/chat.py (context-aware, analysis_id support)
