"""
Global configuration — database (teammate) + MelanoScan inference (AI).
"""

from __future__ import annotations

import logging
import os

import torch
from dotenv import load_dotenv

load_dotenv()

# ---------------------------------------------------------------------------
# Database & auth (teammate)
# ---------------------------------------------------------------------------
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "mysql+pymysql://root:@localhost:3306/melanoscan",
)
SECRET_KEY = os.getenv("SECRET_KEY", "ton_secret_jwt_ici")
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
IMAGES_DIR = os.path.join(UPLOAD_DIR, "images")
REPORTS_DIR = os.path.join(UPLOAD_DIR, "reports")
GRADCAM_DIR = os.path.join(UPLOAD_DIR, "gradcam")

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
ARTIFACTS_DIR = os.path.join(BACKEND_DIR, "models")
ENCODER_PATH = os.path.join(ARTIFACTS_DIR, "encoder.pkl")
SCALER_PATH = os.path.join(ARTIFACTS_DIR, "scaler.pkl")

# Primary weights filename (v12 used when present — see resolve_model_path)
MODEL_PATH = os.path.join(BACKEND_DIR, "best_melanoscan_v12.pth")
MODEL_CANDIDATE_FILES = ("best_melanoscan_v12.pth", "best_melanoscan_v12.pth")


def resolve_model_path() -> str:
    """Prefer v12 checkpoint when available; fall back to v11."""
    for name in MODEL_CANDIDATE_FILES:
        path = os.path.join(BACKEND_DIR, name)
        if os.path.isfile(path):
            return path
    return MODEL_PATH


# ---------------------------------------------------------------------------
# AI inference constants
# ---------------------------------------------------------------------------
THRESHOLD = 0.60
CONFIDENCE_THRESHOLD = THRESHOLD

# Index order MUST match training label_map (notebook v8/v9). Do NOT sort alphabetically.
CLASS_LABELS = ["nv", "mel", "bkl", "bcc", "akiec", "vasc", "df"]

CLASS_FULLNAMES = {
    "nv": "Melanocytic Nevus",
    "mel": "Melanoma",
    "bkl": "Benign Keratosis-like Lesion",
    "bcc": "Basal Cell Carcinoma",
    "akiec": "Actinic Keratosis / Intraepithelial Carcinoma",
    "vasc": "Vascular Lesion",
    "df": "Dermatofibroma",
}

SEX_CATEGORIES = ["female", "male", "unknown"]
LOCALIZATIONS = [
    "abdomen", "acral", "back", "chest", "ear", "face", "foot",
    "genital", "hand", "lower extremity", "neck", "scalp",
    "trunk", "unknown", "upper extremity",
]
TABULAR_FEATURE_NAMES = (
    ["age_scaled"]
    + [f"sex_{s}" for s in SEX_CATEGORIES]
    + [f"localization_{loc}" for loc in LOCALIZATIONS]
)
NUM_TABULAR_FEATURES = len(TABULAR_FEATURE_NAMES)

AGE_MEAN = 51.8
AGE_STD = 16.9

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# ---------------------------------------------------------------------------
# Google Gemini (clinical chat assistant)
# ---------------------------------------------------------------------------
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")


class Settings:
    """Runtime settings namespace (used by routes/services)."""

    GEMINI_API_KEY: str = GEMINI_API_KEY
    GEMINI_MODEL: str = GEMINI_MODEL


settings = Settings()

# ---------------------------------------------------------------------------
# Legacy LLM env vars (optional fallbacks)
# ---------------------------------------------------------------------------
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "gemini")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

# ---------------------------------------------------------------------------
# Clinical chatbot knowledge (rule-based fallback)
# ---------------------------------------------------------------------------
CLINICAL_KNOWLEDGE = {
    "mel": {
        "protocol": (
            "Excision chirurgicale avec marges de securite (1-2 cm selon epaisseur Breslow). "
            "Bilan d'extension ganglionnaire (ganglion sentinelle si epaisseur > 1 mm). "
            "Suivi dermatologique tous les 3-6 mois."
        ),
        "description": (
            "Melanome malin - tumeur maligne melanocytaire. "
            "Risque metastatique eleve. Prise en charge urgente recommandee."
        ),
        "urgency": "URGENT",
    },
    "bcc": {
        "protocol": (
            "Excision chirurgicale standard ou chirurgie micrographique de Mohs pour les zones a risque. "
            "Cryotherapie ou photodynamique pour les formes superficielles. Surveillance annuelle."
        ),
        "description": (
            "Carcinome basocellulaire - tumeur maligne la plus frequente de la peau. "
            "Evolution locale sans metastase habituelle."
        ),
        "urgency": "PRIORITAIRE",
    },
    "akiec": {
        "protocol": (
            "Traitement topique (5-fluorouracile, imiquimod) ou destruction physique "
            "(cryotherapie, laser). Surveillance rapprochee tous les 6 mois."
        ),
        "description": (
            "Keratose actinique / carcinome intra-epidermal - lesion precancereuse "
            "liee a l'exposition solaire."
        ),
        "urgency": "SURVEILLER",
    },
    "nv": {
        "protocol": (
            "Surveillance clinique et dermoscopique annuelle. Exerese si modification recente "
            "(criteres ABCDE). Education du patient a l'auto-surveillance."
        ),
        "description": "Nevus melanocytaire benin - lesion pigmentee benigna la plus frequente.",
        "urgency": "ROUTINE",
    },
    "bkl": {
        "protocol": (
            "Generalement aucun traitement necessaire. Exerese a visee diagnostique si doute. "
            "Cryotherapie si gene esthetique ou symptomatique."
        ),
        "description": (
            "Keratose seborrheique / keratose lichenoide benigne - lesion cutanee benigna frequente."
        ),
        "urgency": "ROUTINE",
    },
    "vasc": {
        "protocol": (
            "Traitement selon la symptomatologie. Laser vasculaire ou sclerotherapie "
            "pour les lesions symptomatiques ou genantes."
        ),
        "description": (
            "Lesion vasculaire cutanee - inclut angiomes, granulomes pyogeniques "
            "et lesions vasculaires diverses."
        ),
        "urgency": "OPTIONNEL",
    },
    "df": {
        "protocol": (
            "Abstention therapeutique en l'absence de symptomes. Exerese simple si gene "
            "fonctionnelle, douleur ou doute diagnostique."
        ),
        "description": "Dermatofibrome - tumeur cutanee benigne d'origine fibroblastique.",
        "urgency": "ROUTINE",
    },
}

API_TITLE = "MelanoScan API"
API_DESCRIPTION = "Multimodal melanoma detection with auth and persistence."
API_VERSION = "2.0.0"

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
LOG_FORMAT = "%(asctime)s | %(levelname)s | %(name)s | %(message)s"
logging.basicConfig(level=logging.INFO, format=LOG_FORMAT)
logger = logging.getLogger("melanoscan_api")
logger.info("Device selectionne : %s", DEVICE)
