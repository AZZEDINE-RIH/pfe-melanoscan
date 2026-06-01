"""
Grad-CAM saliency maps for MelanoScanV11 (ConvNeXt-Tiny image branch).
"""

from __future__ import annotations

import os
from typing import Optional

import cv2
import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image

from app.models.melanoscan import MelanoScanV11, get_gradcam_target_layer
from config import logger


class _GradCAMHooks:
    """Capture forward activations and backward gradients on the target conv stage."""

    def __init__(self, model: MelanoScanV11):
        self._target = get_gradcam_target_layer(model)
        self.activations: Optional[torch.Tensor] = None
        self.gradients: Optional[torch.Tensor] = None
        self._handles: list = []

    def _forward_hook(self, _module, _inputs, output):
        self.activations = output

    def _backward_hook(self, _module, _grad_input, grad_output):
        self.gradients = grad_output[0]

    def register(self):
        self._handles.append(self._target.register_forward_hook(self._forward_hook))
        self._handles.append(self._target.register_full_backward_hook(self._backward_hook))

    def close(self):
        for handle in self._handles:
            handle.remove()
        self._handles.clear()


def _overlay_heatmap_on_image(original_pil: Image.Image, cam_2d: np.ndarray) -> np.ndarray:
    """Resize CAM to 224x224, apply JET colormap, blend 40/60 with original RGB image."""
    cam = np.asarray(cam_2d, dtype=np.float32)
    cam = (cam - cam.min()) / (cam.max() - cam.min() + 1e-8)
    cam_uint8 = np.uint8(255 * cam)

    cam_resized = cv2.resize(cam_uint8, (224, 224), interpolation=cv2.INTER_LINEAR)
    heatmap_bgr = cv2.applyColorMap(cam_resized, cv2.COLORMAP_JET)
    heatmap_rgb = cv2.cvtColor(heatmap_bgr, cv2.COLOR_BGR2RGB)

    original_rgb = np.array(original_pil.convert("RGB").resize((224, 224)), dtype=np.float32)
    blended = (0.4 * original_rgb + 0.6 * heatmap_rgb).astype(np.uint8)
    return blended


def generate_gradcam_overlay(
    model: MelanoScanV11,
    img_tensor: torch.Tensor,
    tab_tensor: torch.Tensor,
    predicted_class_idx: int,
    original_pil: Image.Image,
    analysis_id: int,
    backend_dir: str,
    gradcam_rel_dir: str,
    device: torch.device,
) -> Optional[str]:
    """
    Run Grad-CAM on the predicted class, save overlay JPEG, return relative path.

    Filename: uploads/gradcam/gradcam_<analysis_id>.jpg
    Returns None on failure (logged; does not raise).
    """
    hooks = _GradCAMHooks(model)
    img = img_tensor.detach().clone().to(device)
    tab = tab_tensor.detach().clone().to(device)

    try:
        model.eval()
        hooks.register()

        with torch.enable_grad():
            img.requires_grad_(True)
            logits = model(img, tab)
            model.zero_grad(set_to_none=True)
            score = logits[0, predicted_class_idx]
            score.backward()

        if hooks.activations is None or hooks.gradients is None:
            logger.warning("Grad-CAM | analysis=%s | hooks vides", analysis_id)
            return None

        activations = hooks.activations.detach()
        gradients = hooks.gradients.detach()

        weights = gradients.mean(dim=(2, 3), keepdim=True)
        cam = (weights * activations).sum(dim=1, keepdim=True)
        cam = F.relu(cam)
        cam_2d = cam.squeeze().cpu().numpy()

        overlay = _overlay_heatmap_on_image(original_pil, cam_2d)

        rel_dir = gradcam_rel_dir.replace("\\", "/")
        abs_dir = os.path.join(backend_dir, rel_dir)
        os.makedirs(abs_dir, exist_ok=True)

        filename = f"gradcam_{analysis_id}.jpg"
        abs_path = os.path.join(abs_dir, filename)
        cv2.imwrite(abs_path, cv2.cvtColor(overlay, cv2.COLOR_RGB2BGR))

        rel_path = f"{rel_dir}/{filename}"
        logger.info("Grad-CAM genere | analysis=%s | path=%s", analysis_id, rel_path)
        return rel_path

    except Exception as exc:
        logger.error("Grad-CAM echoue | analysis=%s | %s", analysis_id, exc, exc_info=True)
        return None

    finally:
        hooks.close()
        model.zero_grad(set_to_none=True)
