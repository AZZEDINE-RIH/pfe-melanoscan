"""
MelanoScan FastAPI application factory.

Loads the PyTorch model once at startup into app.state.model (GPU/CPU resident).
"""

from __future__ import annotations

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.models.melanoscan import (
    build_model_from_checkpoint,
    load_state_dict_robust,
    tabular_feature_count,
)
from app.services.tabular import is_model_degenerate, load_preprocessing_artifacts
from config import (
    API_DESCRIPTION,
    API_TITLE,
    API_VERSION,
    BACKEND_DIR,
    DEVICE,
    GRADCAM_DIR,
    IMAGES_DIR,
    NUM_TABULAR_FEATURES,
    REPORTS_DIR,
    UPLOAD_DIR,
    logger,
    resolve_model_path,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    from app.database import Base, engine
    from app.models.orm import Analysis, User  # noqa: F401

    Base.metadata.create_all(bind=engine)

    load_preprocessing_artifacts()

    model_path = resolve_model_path()
    app.state.loaded_checkpoint_name = os.path.basename(model_path)
    app.state.model = None
    app.state.model_healthy = False

    os.makedirs(os.path.join(BACKEND_DIR, UPLOAD_DIR), exist_ok=True)
    os.makedirs(os.path.join(BACKEND_DIR, IMAGES_DIR), exist_ok=True)
    os.makedirs(os.path.join(BACKEND_DIR, REPORTS_DIR), exist_ok=True)
    os.makedirs(os.path.join(BACKEND_DIR, GRADCAM_DIR), exist_ok=True)
    logger.info("Chargement des poids MelanoScan depuis : %s", model_path)

    if not os.path.exists(model_path):
        logger.warning(
            "Fichier de poids introuvable : %s. Placez best_melanoscan_v11.pth dans backend/.",
            model_path,
        )
    else:
        try:
            state_dict = load_state_dict_robust(model_path)
            mlp_in = tabular_feature_count(state_dict)
            if mlp_in != NUM_TABULAR_FEATURES:
                raise ValueError(
                    f"Checkpoint incompatible : {mlp_in} features tabulaires, "
                    f"attendu {NUM_TABULAR_FEATURES}."
                )
            net = build_model_from_checkpoint(state_dict)
            net.to(DEVICE)
            net.eval()
            app.state.model = net
            app.state.model_healthy = not is_model_degenerate(net, DEVICE)
            if app.state.model_healthy:
                logger.info(
                    "Modele %s charge et valide sur %s.",
                    app.state.loaded_checkpoint_name,
                    DEVICE,
                )
            else:
                logger.error(
                    "Modele %s charge mais degeneré (~15%% sur toutes les classes).",
                    app.state.loaded_checkpoint_name,
                )
        except Exception as exc:
            logger.error("Echec du chargement du modele : %s", exc, exc_info=True)
            app.state.model = None
            app.state.model_healthy = False

    yield

    app.state.model = None
    app.state.model_healthy = False
    logger.info("Modele libere de la memoire.")


def create_app() -> FastAPI:
    from app.api.endpoints import router as legacy_router
    from app.routes.articles import router as articles_router
    from app.routes.auth import router as auth_router
    from app.routes.chat import router as chat_router
    from app.routes.diagnostics import router as diagnostics_router

    application = FastAPI(
        title=API_TITLE,
        description=API_DESCRIPTION,
        version=API_VERSION,
        lifespan=lifespan,
    )
    application.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    application.include_router(auth_router)
    application.include_router(articles_router)
    application.include_router(chat_router)
    application.include_router(diagnostics_router)
    application.include_router(legacy_router)
    uploads_abs = os.path.join(BACKEND_DIR, UPLOAD_DIR)
    os.makedirs(uploads_abs, exist_ok=True)
    application.mount("/uploads", StaticFiles(directory=uploads_abs), name="uploads")
    return application
