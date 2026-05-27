from dataclasses import dataclass
from io import BytesIO
from typing import Any
import warnings

import numpy as np


IMAGE_SIZE = (224, 224)
RGB_HIST_BINS = 32
HSV_HIST_BINS = 32
LBP_METHOD = "uniform"
LBP_GRID_SIZE = (4, 4)
LBP_SCALES = ((8, 1), (16, 2), (24, 3))

COLOR_FEATURE_LENGTH = 3 * (RGB_HIST_BINS + HSV_HIST_BINS + 4)
LBP_FEATURE_LENGTH = sum((points + 2) * (1 + LBP_GRID_SIZE[0] * LBP_GRID_SIZE[1]) for points, _ in LBP_SCALES)
EXPECTED_FEATURE_LENGTH = COLOR_FEATURE_LENGTH + LBP_FEATURE_LENGTH


class ImageDecodeError(ValueError):
    pass


class FeatureExtractionDependencyError(RuntimeError):
    pass


@dataclass(frozen=True)
class ExtractedFeatures:
    vector: np.ndarray
    bbox: tuple[int, int, int, int] | None


def _load_pillow() -> tuple[Any, Any]:
    try:
        from PIL import Image, ImageOps
    except ImportError as exc:
        raise FeatureExtractionDependencyError(
            "pillow is required for image decoding and resizing."
        ) from exc
    return Image, ImageOps


def _load_cv2() -> Any:
    try:
        import cv2
    except ImportError as exc:
        raise FeatureExtractionDependencyError(
            "opencv-python-headless is required for BGR compatibility helpers."
        ) from exc
    return cv2


def _load_skimage_color() -> tuple[Any, Any]:
    try:
        from skimage.color import rgb2gray, rgb2hsv
    except ImportError as exc:
        raise FeatureExtractionDependencyError(
            "scikit-image is required for color feature extraction."
        ) from exc
    return rgb2gray, rgb2hsv


def _load_local_binary_pattern() -> Any:
    try:
        from skimage.feature import local_binary_pattern
    except ImportError as exc:
        raise FeatureExtractionDependencyError(
            "scikit-image is required for LBP feature extraction."
        ) from exc
    return local_binary_pattern


def decode_image_bytes_to_rgb(image_bytes: bytes) -> np.ndarray:
    Image, ImageOps = _load_pillow()
    try:
        with Image.open(BytesIO(image_bytes)) as pil_image:
            pil_image = ImageOps.exif_transpose(pil_image)
            rgb = np.array(pil_image.convert("RGB"))
    except Exception as exc:
        raise ImageDecodeError("Uploaded file is not a readable image.") from exc

    return rgb.astype(np.uint8, copy=False)


def preprocess_image_rgb(image_rgb: np.ndarray) -> np.ndarray:
    Image, _ = _load_pillow()
    if image_rgb.ndim != 3 or image_rgb.shape[2] != 3:
        raise ValueError("Expected an RGB image with 3 channels.")

    pil_image = Image.fromarray(image_rgb.astype(np.uint8, copy=False))
    resized = pil_image.resize(IMAGE_SIZE)
    return np.array(resized, dtype=np.uint8)


def _lbp_histogram_from_map(lbp_map: np.ndarray, points: int, method: str) -> np.ndarray:
    n_bins = points + 2 if method == "uniform" else int(lbp_map.max() + 1)
    hist, _ = np.histogram(lbp_map.ravel(), bins=n_bins, range=(0, n_bins), density=True)
    return np.nan_to_num(hist).astype(np.float32)


def _spatial_lbp_histograms(
    lbp_map: np.ndarray,
    points: int,
    method: str,
    grid_size: tuple[int, int],
) -> np.ndarray:
    rows, cols = grid_size
    h, w = lbp_map.shape
    row_edges = np.linspace(0, h, rows + 1, dtype=int)
    col_edges = np.linspace(0, w, cols + 1, dtype=int)
    features = []

    for row_idx in range(rows):
        for col_idx in range(cols):
            patch = lbp_map[
                row_edges[row_idx] : row_edges[row_idx + 1],
                col_edges[col_idx] : col_edges[col_idx + 1],
            ]
            features.append(_lbp_histogram_from_map(patch, points, method))

    return np.concatenate(features).astype(np.float32)


def extract_lbp_feature_from_rgb(image_rgb: np.ndarray) -> np.ndarray:
    rgb2gray, _ = _load_skimage_color()
    local_binary_pattern = _load_local_binary_pattern()
    gray = rgb2gray(image_rgb)

    feature_parts = []
    for points, radius in LBP_SCALES:
        with warnings.catch_warnings():
            warnings.filterwarnings(
                "ignore",
                message="Applying `local_binary_pattern` to floating-point images*",
                category=UserWarning,
            )
            lbp_map = local_binary_pattern(gray, points, radius, method=LBP_METHOD)
        feature_parts.append(_lbp_histogram_from_map(lbp_map, points, LBP_METHOD))
        feature_parts.append(
            _spatial_lbp_histograms(lbp_map, points, LBP_METHOD, LBP_GRID_SIZE)
        )

    return np.concatenate(feature_parts).astype(np.float32)


def extract_color_feature_from_rgb(image_rgb: np.ndarray) -> np.ndarray:
    _, rgb2hsv = _load_skimage_color()
    hsv = rgb2hsv(image_rgb)
    features: list[float] = []

    for channel in range(3):
        rgb_hist, _ = np.histogram(
            image_rgb[:, :, channel],
            bins=RGB_HIST_BINS,
            range=(0, 255),
            density=True,
        )
        hsv_hist, _ = np.histogram(
            hsv[:, :, channel],
            bins=HSV_HIST_BINS,
            range=(0.0, 1.0),
            density=True,
        )
        features.extend(np.nan_to_num(rgb_hist).tolist())
        features.extend(np.nan_to_num(hsv_hist).tolist())
        features.extend(
            [
                float(np.mean(image_rgb[:, :, channel])),
                float(np.std(image_rgb[:, :, channel])),
                float(np.min(image_rgb[:, :, channel])),
                float(np.max(image_rgb[:, :, channel])),
            ]
        )

    return np.array(features, dtype=np.float32)


def extract_color_lbp_feature_from_rgb(image_rgb: np.ndarray) -> np.ndarray:
    color_features = extract_color_feature_from_rgb(image_rgb)
    lbp_features = extract_lbp_feature_from_rgb(image_rgb)
    vector = np.concatenate([color_features, lbp_features]).astype(np.float32)
    if vector.shape[0] != EXPECTED_FEATURE_LENGTH:
        raise ValueError(
            f"Feature vector length {vector.shape[0]} does not match expected "
            f"color_lbp length {EXPECTED_FEATURE_LENGTH}."
        )
    return vector


def extract_features_from_image_bytes(image_bytes: bytes) -> ExtractedFeatures:
    image_rgb = decode_image_bytes_to_rgb(image_bytes)
    processed_rgb = preprocess_image_rgb(image_rgb)
    vector = extract_color_lbp_feature_from_rgb(processed_rgb)
    return ExtractedFeatures(vector=vector, bbox=None)


def decode_image_bytes_to_bgr(image_bytes: bytes) -> np.ndarray:
    cv2 = _load_cv2()
    image_rgb = decode_image_bytes_to_rgb(image_bytes)
    return cv2.cvtColor(image_rgb, cv2.COLOR_RGB2BGR)


def preprocess_image_bgr(
    image_bgr: np.ndarray,
) -> tuple[np.ndarray, tuple[int, int, int, int] | None]:
    cv2 = _load_cv2()
    resized = cv2.resize(image_bgr, IMAGE_SIZE, interpolation=cv2.INTER_AREA)
    return resized, None


def extract_combined_feature_from_bgr(image_bgr: np.ndarray) -> np.ndarray:
    cv2 = _load_cv2()
    image_rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
    return extract_color_lbp_feature_from_rgb(image_rgb)
