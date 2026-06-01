"""
Tabular feature engineering and sklearn artifact loading.
Order: [age_scaled] + [female, male, unknown] + [15 localizations alphabetical].
"""

from __future__ import annotations

import logging
import math
import os
from typing import List, Optional, Tuple

import joblib
import numpy as np
import pandas as pd
import torch
import torch.nn.functional as F

from config import (
    AGE_MEAN,
    AGE_STD,
    ENCODER_PATH,
    LOCALIZATIONS,
    NUM_TABULAR_FEATURES,
    SCALER_PATH,
    SEX_CATEGORIES,
)

logger = logging.getLogger("melanoscan_api")

_encoder = None
_scaler = None
_artifacts_loaded = False


def load_preprocessing_artifacts() -> Tuple[Optional[object], Optional[object]]:
    """Load sklearn encoder/scaler from backend/models/."""
    global _encoder, _scaler, _artifacts_loaded
    if _artifacts_loaded:
        return _encoder, _scaler

    _artifacts_loaded = True
    if os.path.isfile(ENCODER_PATH) and os.path.isfile(SCALER_PATH):
        try:
            _encoder = joblib.load(ENCODER_PATH)
            _scaler = joblib.load(SCALER_PATH)
            logger.info("Artefacts sklearn charges depuis %s", os.path.dirname(ENCODER_PATH))
        except Exception as exc:
            logger.warning("Echec chargement encoder/scaler : %s", exc)
            _encoder, _scaler = None, None
    else:
        logger.warning(
            "encoder.pkl / scaler.pkl absents dans backend/models/. "
            "Copiez-les depuis le notebook de preprocessing Kaggle."
        )
    return _encoder, _scaler


def _build_vector_sklearn(
    age: float,
    sex: str,
    localization: str,
    encoder,
    scaler,
) -> np.ndarray:
    row = pd.DataFrame(
        [{"sex": sex.strip().lower(), "localization": localization.strip().lower()}]
    )
    encoded = encoder.transform(row)
    age_scaled = scaler.transform(np.array([[age]], dtype=np.float64))
    return np.concatenate([age_scaled.flatten(), encoded.flatten()]).astype(np.float32)


def _build_vector_manual(
    age: float,
    sex: str,
    localization: str,
) -> List[float]:
    age_scaled = (age - AGE_MEAN) / AGE_STD
    sex_lower = sex.strip().lower()
    sex_vector = [1.0 if sex_lower == cat else 0.0 for cat in SEX_CATEGORIES]
    loc_lower = localization.strip().lower()
    loc_vector = [1.0 if loc_lower == loc else 0.0 for loc in LOCALIZATIONS]
    return [age_scaled] + sex_vector + loc_vector


def build_tabular_vector(age: float, sex: str, localization: str) -> torch.Tensor:
    """
    Build the 19-feature tensor in training order (tabular_train.csv / v9 TABULAR_COLS).
    Signature accepts (age, localization, sex) in any call order via named args at call site.
    """
    encoder, scaler = load_preprocessing_artifacts()
    if encoder is not None and scaler is not None:
        vector = _build_vector_sklearn(age, sex, localization, encoder, scaler)
    else:
        vector = _build_vector_manual(age, sex, localization)

    assert len(vector) == NUM_TABULAR_FEATURES, (
        f"Vecteur tabulaire invalide : {len(vector)} features (attendu {NUM_TABULAR_FEATURES})"
    )
    return torch.tensor([vector], dtype=torch.float32)


def is_model_degenerate(model: torch.nn.Module, device: torch.device) -> bool:
    """True if checkpoint outputs near-uniform softmax (~1/7 per class)."""
    model.eval()
    with torch.no_grad():
        img_a = torch.randn(1, 3, 224, 224, device=device)
        img_b = torch.randn(1, 3, 224, 224, device=device) * 1.5 + 0.2
        tab_a = build_tabular_vector(50, "male", "back").to(device)
        tab_b = build_tabular_vector(70, "female", "face").to(device)

        p_a = F.softmax(model(img_a, tab_a), dim=1).squeeze()
        p_b = F.softmax(model(img_b, tab_b), dim=1).squeeze()

        max_conf = max(p_a.max().item(), p_b.max().item())
        entropy = -(p_a * torch.log(p_a.clamp(min=1e-8))).sum().item()
        max_entropy = math.log(7)

    nearly_uniform = max_conf < 0.22 and entropy > max_entropy - 0.15
    if nearly_uniform:
        logger.error(
            "Modele degeneré detecte (confiance max %.1f%%, entropie ~uniforme). "
            "Remplacez le fichier .pth par l'export Kaggle apres Balanced Acc > 85%%.",
            max_conf * 100,
        )
    return nearly_uniform
