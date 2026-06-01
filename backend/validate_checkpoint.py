"""Run: python validate_checkpoint.py — checks if the MelanoScan checkpoint is usable."""

import sys

from app.core.config import NUM_TABULAR_FEATURES, resolve_model_path, BACKEND_DIR, MODEL_CANDIDATE_FILES, DEVICE
from app.models.melanoscan import build_model_from_checkpoint, load_state_dict_robust, tabular_feature_count
from app.services.tabular import build_tabular_vector, is_model_degenerate, load_preprocessing_artifacts
import os


def main() -> int:
    load_preprocessing_artifacts()
    model_path = resolve_model_path()
    print(f"Checkpoint: {model_path}")

    if not os.path.isfile(model_path):
        print(f"FAIL: no weights found. Copy best_melanoscan_v12.pth into:\n  {BACKEND_DIR}")
        print(f"  (also accepts: {', '.join(MODEL_CANDIDATE_FILES)})")
        return 1

    sd = load_state_dict_robust(model_path)
    mlp_in = tabular_feature_count(sd)
    print(f"Tabular features in checkpoint: {mlp_in} (expected {NUM_TABULAR_FEATURES})")
    if mlp_in != NUM_TABULAR_FEATURES:
        print("FAIL: wrong architecture (need 19 tabular features)")
        return 1

    net = build_model_from_checkpoint(sd)
    net.to(DEVICE)
    net.eval()

    if is_model_degenerate(net, DEVICE):
        print(
            "FAIL: model outputs ~15% on every class (degenerate checkpoint).\n"
            f"  Re-export {os.path.basename(model_path)} from Kaggle after Balanced Acc > 85%."
        )
        return 1

    print("OK: checkpoint looks healthy for inference.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
