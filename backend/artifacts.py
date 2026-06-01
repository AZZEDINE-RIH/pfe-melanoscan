"""Backward-compatible re-exports — prefer app.services.tabular directly."""

from app.services.tabular import (
    build_tabular_vector,
    is_model_degenerate,
    load_preprocessing_artifacts,
    _build_vector_manual as build_tabular_vector_manual,
    _build_vector_sklearn as build_tabular_vector_sklearn,
)

__all__ = [
    "build_tabular_vector",
    "is_model_degenerate",
    "load_preprocessing_artifacts",
    "build_tabular_vector_manual",
    "build_tabular_vector_sklearn",
]
