"""Runtime model state — deprecated; model lives on app.state after startup."""

from __future__ import annotations

from typing import Optional

from app.models.melanoscan import MelanoScanV11

model: Optional[MelanoScanV11] = None
model_healthy: bool = False
loaded_checkpoint_name: str = ""
