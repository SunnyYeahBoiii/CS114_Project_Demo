from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

import cv2

from app.classifier import FruitClassifier
from app.config import DEFAULT_MODEL_PATH, DEFAULT_SCALER_PATH
from app.feature_extraction import (
    EXPECTED_FEATURE_LENGTH,
    decode_image_bytes_to_rgb,
    extract_color_lbp_feature_from_rgb,
    preprocess_image_rgb,
)


DEFAULT_OUTPUT_DIR = Path(__file__).resolve().parents[1] / "debug_outputs"


def _json_default(value: Any) -> Any:
    if hasattr(value, "item"):
        return value.item()
    if isinstance(value, Path):
        return str(value)
    return str(value)


def inspect_image(
    image_path: Path,
    model_path: Path,
    scaler_path: Path,
    output_dir: Path,
) -> dict[str, Any]:
    image_bytes = image_path.read_bytes()
    image_rgb = decode_image_bytes_to_rgb(image_bytes)
    processed_rgb = preprocess_image_rgb(image_rgb)
    feature = extract_color_lbp_feature_from_rgb(processed_rgb)

    output_dir.mkdir(parents=True, exist_ok=True)
    stem = image_path.stem
    processed_path = output_dir / f"{stem}_processed_224.jpg"
    original_path = output_dir / f"{stem}_original_rgb.jpg"
    cv2.imwrite(str(original_path), cv2.cvtColor(image_rgb, cv2.COLOR_RGB2BGR))
    cv2.imwrite(str(processed_path), cv2.cvtColor(processed_rgb, cv2.COLOR_RGB2BGR))

    classifier = FruitClassifier(
        model_path=model_path,
        scaler_path=scaler_path,
        model_name=model_path.name,
    )

    try:
        result = classifier.predict(image_bytes, filename=image_path.name)
        model_result = result.model_dump()
    except Exception as exc:
        model_result = {
            "error": f"{type(exc).__name__}: {exc}",
        }

    return {
        "image": str(image_path),
        "originalShape": list(image_rgb.shape),
        "processedImage": str(processed_path),
        "originalDebugImage": str(original_path),
        "expectedFeatureLength": EXPECTED_FEATURE_LENGTH,
        "featureShape": list(feature.reshape(1, -1).shape),
        "featureMin": float(feature.min()),
        "featureMax": float(feature.max()),
        "featureMean": float(feature.mean()),
        "modelPath": str(model_path),
        "scalerPath": str(scaler_path),
        "result": model_result,
    }


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Debug FruitCheck color_lbp preprocessing and XGBoost prediction.",
    )
    parser.add_argument("image", type=Path, help="Path to the uploaded image.")
    parser.add_argument(
        "--model-path",
        type=Path,
        default=DEFAULT_MODEL_PATH,
        help="Path to the XGBoost .json model file.",
    )
    parser.add_argument(
        "--scaler-path",
        type=Path,
        default=DEFAULT_SCALER_PATH,
        help="Path to the fitted StandardScaler .joblib file.",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=DEFAULT_OUTPUT_DIR,
        help="Directory for debug preprocessed images.",
    )
    args = parser.parse_args()

    report = inspect_image(
        image_path=args.image,
        model_path=args.model_path,
        scaler_path=args.scaler_path,
        output_dir=args.output_dir,
    )
    print(json.dumps(report, ensure_ascii=False, indent=2, default=_json_default))


if __name__ == "__main__":
    main()
