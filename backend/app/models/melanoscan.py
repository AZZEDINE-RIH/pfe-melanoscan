"""
MelanoScanV11 multimodal architecture, image transforms, and checkpoint loading.
ConvNeXt-Tiny backbone + tabular MLP + fusion classifier (19 tabular features).
"""

from __future__ import annotations

import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import models, transforms

from config import logger

# Matches Kaggle val_trans: Resize(224) + ImageNet normalize (no CenterCrop at val time)
IMAGE_TRANSFORM = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225],
    ),
])


class MelanoScanV11(nn.Module):
    """ConvNeXt-Tiny backbone + tabular MLP + fusion classifier."""

    def __init__(self, num_classes: int = 7, num_tabular_features: int = 19):
        super().__init__()
        self.backbone = models.convnext_tiny(weights=None)
        img_features = self.backbone.classifier[2].in_features
        self.backbone.classifier = nn.Identity()

        self.mlp = nn.Sequential(
            nn.Linear(num_tabular_features, 128),
            nn.BatchNorm1d(128),
            nn.GELU(),
            nn.Linear(128, 64),
            nn.BatchNorm1d(64),
        )

        self.classifier = nn.Sequential(
            nn.Linear(img_features + 64, 512),
            nn.BatchNorm1d(512),
            nn.GELU(),
            nn.Dropout(0.5),
            nn.Linear(512, 128),
            nn.BatchNorm1d(128),
            nn.GELU(),
            nn.Dropout(0.3),
            nn.Linear(128, num_classes),
        )

    def forward(self, img: torch.Tensor, tab: torch.Tensor) -> torch.Tensor:
        x = self.backbone(img)
        if x.dim() > 2:
            x = F.adaptive_avg_pool2d(x, (1, 1))
            x = torch.flatten(x, 1)
        tab_feat = self.mlp(tab)
        combined = torch.cat((x, tab_feat), dim=1)
        return self.classifier(combined)


# Backward-compatible alias used by validate_checkpoint and legacy imports
MelanoScanV12 = MelanoScanV11


def load_state_dict_robust(path: str) -> dict:
    """Load a checkpoint file, unwrapping common nested key formats."""
    raw = torch.load(path, map_location="cpu", weights_only=False)
    if isinstance(raw, nn.Module):
        return raw.state_dict()
    if isinstance(raw, dict):
        for key in ("state_dict", "model", "model_state_dict", "net"):
            if key in raw and isinstance(raw[key], dict):
                logger.info("Checkpoint wrappe detecte - extraction via la cle %s", key)
                return raw[key]
    return raw


def tabular_feature_count(state_dict: dict) -> int:
    return int(state_dict["mlp.0.weight"].shape[1])


def build_model_from_checkpoint(state_dict: dict) -> MelanoScanV11:
    num_tabular = tabular_feature_count(state_dict)
    net = MelanoScanV11(num_classes=7, num_tabular_features=num_tabular)
    net.load_state_dict(state_dict, strict=True)
    return net


def get_gradcam_target_layer(model: MelanoScanV11) -> nn.Module:
    """
    Last ConvNeXt-Tiny feature stage (768-ch) before adaptive average pooling.
    Hook here for Grad-CAM saliency maps.
    """
    return model.backbone.features[-1]
