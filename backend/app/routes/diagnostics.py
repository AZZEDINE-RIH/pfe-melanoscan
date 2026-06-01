"""
Diagnostics routes — multimodal inference + DB persistence + PDF reports.

POST /api/diagnostics  → upload image + metadata → predict → PDF → save Analysis
GET  /api/diagnostics  → analysis history for logged-in user
"""

from __future__ import annotations

import io
import os
import uuid

import numpy as np
import torch
import torch.nn.functional as F
from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from PIL import Image
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Analysis, User
from app.models.melanoscan import IMAGE_TRANSFORM
from app.schemas import ReportRequest
from app.services.gradcam import generate_gradcam_overlay
from app.services.report import save_report_pdf_file
from app.services.tabular import build_tabular_vector
from config import (
    BACKEND_DIR,
    CLASS_FULLNAMES,
    CLASS_LABELS,
    DEVICE,
    GRADCAM_DIR,
    IMAGES_DIR,
    LOCALIZATIONS,
    REPORTS_DIR,
    THRESHOLD,
    logger,
)

router = APIRouter(prefix="/api/diagnostics", tags=["diagnostics"])


def _map_patient_sex(sex: str) -> str:
    """
    Map incoming metadata sex to Analysis.patient_sex DB enum: male | female | other.
    API accepts 'unknown' which becomes 'other'.
    """
    cleaned = sex.strip().lower()
    if cleaned == "unknown":
        return "other"
    if cleaned not in ("male", "female", "other"):
        raise HTTPException(
            status_code=422,
            detail="sex doit etre : male, female ou unknown",
        )
    return cleaned


def _validate_metadata(age: float, sex: str, lesion_localization: str) -> tuple[str, str]:
    sex_cleaned = sex.strip().lower()
    loc_cleaned = lesion_localization.strip().lower()

    if sex_cleaned not in ("male", "female", "unknown"):
        raise HTTPException(status_code=422, detail="sex doit etre : male, female ou unknown")
    if loc_cleaned not in LOCALIZATIONS:
        raise HTTPException(
            status_code=422,
            detail=f"lesion_localization doit etre l'une de : {', '.join(LOCALIZATIONS)}",
        )
    if not (0 <= age < 130):
        raise HTTPException(status_code=422, detail="age doit etre compris entre 0 et 129.")
    return sex_cleaned, loc_cleaned


def _ensure_model_ready(request: Request) -> torch.nn.Module:
    model = getattr(request.app.state, "model", None)
    model_healthy = getattr(request.app.state, "model_healthy", False)
    checkpoint = getattr(request.app.state, "loaded_checkpoint_name", "")

    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Modele non charge. Placez best_melanoscan_v11.pth dans le dossier backend/.",
        )
    if not model_healthy:
        raise HTTPException(
            status_code=503,
            detail=(
                f"Checkpoint invalide ou degeneré ({checkpoint or 'poids'}). "
                "Re-exportez le .pth depuis Kaggle (Balanced Acc > 85%) et copiez "
                "encoder.pkl + scaler.pkl dans backend/models/."
            ),
        )
    return model


def _save_image_upload(file: UploadFile, raw: bytes) -> str:
    """Persist uploaded dermoscopic image under uploads/images/. Returns relative path."""
    abs_dir = os.path.join(BACKEND_DIR, IMAGES_DIR)
    os.makedirs(abs_dir, exist_ok=True)
    ext = os.path.splitext(file.filename or "image.jpg")[1] or ".jpg"
    filename = f"{uuid.uuid4().hex}{ext}"
    abs_path = os.path.join(abs_dir, filename)
    with open(abs_path, "wb") as handle:
        handle.write(raw)
    rel_path = f"{IMAGES_DIR.replace(chr(92), '/')}/{filename}"
    return rel_path


def _generate_and_save_pdf(
    predicted_class: str,
    confidence_pct: float,
    prob_dict: dict,
    age: float,
    sex_cleaned: str,
    loc_cleaned: str,
    image_filename: str,
) -> str:
    """Generate clinical PDF after successful prediction; return relative path."""
    report_payload = ReportRequest(
        predicted_class=predicted_class,
        confidence=confidence_pct,
        probabilities=prob_dict,
        age=age,
        sex=sex_cleaned,
        localization=loc_cleaned,
        image_filename=image_filename or "",
    )
    return save_report_pdf_file(report_payload, BACKEND_DIR, REPORTS_DIR)


@router.post("")
async def submit_diagnostic(
    request: Request,
    file: UploadFile = File(...),
    age: float = Form(...),
    sex: str = Form(...),
    lesion_localization: str = Form(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Run MelanoScan inference, reject OOD (< 60%), generate PDF, persist full Analysis row.
    """
    model = _ensure_model_ready(request)
    sex_cleaned, loc_cleaned = _validate_metadata(age, sex, lesion_localization)
    mapped_sex = _map_patient_sex(sex_cleaned)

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

    probabilities_dict = {label: round(prob, 6) for label, prob in zip(CLASS_LABELS, probs)}
    predicted_idx = int(np.argmax(probs))
    predicted_class = CLASS_LABELS[predicted_idx]
    top_prob = float(probs[predicted_idx])
    confidence_pct = round(top_prob * 100, 2)

    if top_prob < THRESHOLD:
        logger.info(
            "Diagnostic rejete (OOD) | user=%s | confiance=%.2f%% < seuil=%.0f%%",
            current_user.id,
            confidence_pct,
            THRESHOLD * 100,
        )
        raise HTTPException(
            status_code=400,
            detail={
                "status": "rejected",
                "message": (
                    "Cette image ne semble pas correspondre a une lesion dermatologique valide. "
                    "Veuillez telecharger une image dermoscopique claire d'une lesion cutanee."
                ),
                "confidence": confidence_pct,
                "threshold": THRESHOLD * 100,
            },
        )

    saved_image_path = _save_image_upload(file, raw)

    try:
        saved_pdf_path = _generate_and_save_pdf(
            predicted_class=predicted_class,
            confidence_pct=confidence_pct,
            prob_dict=probabilities_dict,
            age=age,
            sex_cleaned=sex_cleaned,
            loc_cleaned=loc_cleaned,
            image_filename=file.filename or "",
        )
    except Exception as exc:
        logger.error("Echec generation PDF | user=%s | %s", current_user.id, exc, exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Prediction reussie mais echec de generation du rapport PDF : {exc}",
        ) from exc

    new_analysis = Analysis(
        user_id=current_user.id,
        image_path=saved_image_path,
        gradcam_path=None,
        predicted_class=predicted_class,
        confidence=float(top_prob),
        all_probs=probabilities_dict,
        patient_age=int(age),
        patient_sex=mapped_sex,
        lesion_localization=loc_cleaned,
        pdf_report_path=saved_pdf_path,
    )

    try:
        db.add(new_analysis)
        db.commit()
        db.refresh(new_analysis)
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error(
            "Echec persistance Analysis | user=%s | image=%s | pdf=%s | %s",
            current_user.id,
            saved_image_path,
            saved_pdf_path,
            exc,
            exc_info=True,
        )
        raise HTTPException(
            status_code=500,
            detail="Erreur lors de l'enregistrement de l'analyse en base de donnees.",
        ) from exc

    saved_gradcam_path = generate_gradcam_overlay(
        model=model,
        img_tensor=img_tensor,
        tab_tensor=tab_tensor,
        predicted_class_idx=predicted_idx,
        original_pil=pil_image,
        analysis_id=new_analysis.id,
        backend_dir=BACKEND_DIR,
        gradcam_rel_dir=GRADCAM_DIR,
        device=DEVICE,
    )

    if saved_gradcam_path:
        try:
            new_analysis.gradcam_path = saved_gradcam_path
            db.commit()
            db.refresh(new_analysis)
        except SQLAlchemyError as exc:
            db.rollback()
            logger.error(
                "Grad-CAM genere mais echec MAJ BDD | analysis=%s | %s",
                new_analysis.id,
                exc,
                exc_info=True,
            )

    gradcam_url = f"/{saved_gradcam_path.replace(chr(92), '/')}" if saved_gradcam_path else None

    logger.info(
        "Diagnostic enregistre | id=%s | user=%s | classe=%s | confiance=%.2f%% | pdf=%s | gradcam=%s",
        new_analysis.id,
        current_user.id,
        predicted_class,
        confidence_pct,
        saved_pdf_path,
        saved_gradcam_path,
    )

    return {
        "id": new_analysis.id,
        "predicted_class": predicted_class,
        "predicted_fullname": CLASS_FULLNAMES[predicted_class],
        "confidence": confidence_pct,
        "probabilities": probabilities_dict,
        "all_probs": probabilities_dict,
        "metadata": {
            "age": age,
            "sex": sex_cleaned,
            "patient_sex": mapped_sex,
            "localization": loc_cleaned,
            "lesion_localization": loc_cleaned,
            "filename": file.filename,
        },
        "image_path": saved_image_path,
        "image_url": f"/{saved_image_path.replace(chr(92), '/')}",
        "gradcam_path": saved_gradcam_path,
        "gradcam_url": gradcam_url,
        "pdf_report_path": saved_pdf_path,
        "created_at": new_analysis.created_at.isoformat() if new_analysis.created_at else None,
    }


def _asset_url(relative_path: str | None) -> str | None:
    if not relative_path:
        return None
    return f"/{relative_path.replace(chr(92), '/')}"


def _serialize_analysis(row: Analysis) -> dict:
    """Normalize an Analysis ORM row for API responses."""
    created = row.created_at
    return {
        "id": row.id,
        "image_path": row.image_path,
        "gradcam_path": row.gradcam_path,
        "predicted_class": row.predicted_class,
        "predicted_fullname": CLASS_FULLNAMES.get(row.predicted_class, row.predicted_class),
        "confidence": round(float(row.confidence) * 100, 2),
        "patient_age": row.patient_age,
        "patient_sex": row.patient_sex,
        "lesion_localization": row.lesion_localization,
        "pdf_report_path": row.pdf_report_path,
        "image_url": _asset_url(row.image_path),
        "gradcam_url": _asset_url(row.gradcam_path),
        "pdf_url": _asset_url(row.pdf_report_path),
        "created_at": created.isoformat() if created else None,
        "created_at_display": created.strftime("%d/%m/%Y %H:%M") if created else None,
    }


@router.get("")
def list_diagnostics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return all analyses for the authenticated user, newest first."""
    rows = (
        db.query(Analysis)
        .filter(Analysis.user_id == current_user.id)
        .order_by(Analysis.created_at.desc())
        .all()
    )
    return [_serialize_analysis(row) for row in rows]
