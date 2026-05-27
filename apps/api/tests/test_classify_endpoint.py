from pathlib import Path

import numpy as np
import pytest
from fastapi.testclient import TestClient

from app.classifier import FruitClassifier
from app.feature_extraction import (
    EXPECTED_FEATURE_LENGTH,
    ExtractedFeatures,
    IMAGE_SIZE,
    extract_color_lbp_feature_from_rgb,
)
from app.main import create_app
from app.routes import get_classifier
from app.schemas import ClassificationResult


def test_classify_rejects_non_image_upload():
    app = create_app()
    client = TestClient(app)

    response = client.post(
        "/classify",
        files={"file": ("notes.txt", b"not an image", "text/plain")},
    )

    assert response.status_code == 415
    assert "Unsupported file type" in response.json()["detail"]


def test_classify_returns_model_prediction_for_uploaded_image():
    class FakeClassifier:
        def predict(self, image_bytes: bytes, filename: str | None = None):
            assert image_bytes == b"fake image bytes"
            assert filename == "fruit.png"
            return ClassificationResult(
                status="healthy",
                confidence=97.5,
                fruitName="Unknown",
                condition="Fresh / healthy",
                suggestion="Fruit looks safe to use.",
                rawLabel="fresh",
                modelName="fake-model",
                probabilities={"healthy": 97.5, "rotten": 2.5},
            )

    app = create_app()
    app.dependency_overrides[get_classifier] = lambda: FakeClassifier()
    client = TestClient(app)

    response = client.post(
        "/classify",
        files={"file": ("fruit.png", b"fake image bytes", "image/png")},
    )

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy",
        "confidence": 97.5,
        "fruitName": "Unknown",
        "condition": "Fresh / healthy",
        "suggestion": "Fruit looks safe to use.",
        "rawLabel": "fresh",
        "modelName": "fake-model",
        "probabilities": {"healthy": 97.5, "rotten": 2.5},
        "bbox": None,
        "featureShape": None,
    }


def test_color_lbp_feature_vector_matches_xgboost_width():
    image_rgb = np.zeros((IMAGE_SIZE[1], IMAGE_SIZE[0], 3), dtype=np.uint8)

    feature = extract_color_lbp_feature_from_rgb(image_rgb)

    assert feature.shape == (EXPECTED_FEATURE_LENGTH,)
    assert EXPECTED_FEATURE_LENGTH == 1122
    assert feature.dtype == np.float32
    assert np.isfinite(feature).all()


def test_xgboost_json_model_loads_with_expected_width():
    import xgboost as xgb

    model_path = (
        Path(__file__).resolve().parents[3]
        / "model_weights"
        / "color_lbp_xgboost_model.json"
    )

    model = xgb.XGBClassifier()
    model.load_model(str(model_path))

    assert model.n_features_in_ == EXPECTED_FEATURE_LENGTH
    assert model.classes_.tolist() == [0, 1]


def test_classifier_applies_scaler_before_xgboost_prediction(monkeypatch):
    raw_feature = np.arange(EXPECTED_FEATURE_LENGTH, dtype=np.float32)

    def fake_extract_features(image_bytes: bytes):
        assert image_bytes == b"image"
        return ExtractedFeatures(vector=raw_feature, bbox=None)

    class FakeScaler:
        def __init__(self):
            self.seen = None

        def transform(self, feature_row: np.ndarray):
            self.seen = feature_row.copy()
            return feature_row + 1

    class FakeModel:
        n_features_in_ = EXPECTED_FEATURE_LENGTH
        classes_ = np.array([0, 1])

        def __init__(self):
            self.seen = None

        def predict(self, feature_row: np.ndarray):
            self.seen = feature_row.copy()
            assert feature_row[0, 0] == 1
            return np.array([1])

        def predict_proba(self, feature_row: np.ndarray):
            assert feature_row[0, 0] == 1
            return np.array([[0.25, 0.75]])

    monkeypatch.setattr(
        "app.classifier.extract_features_from_image_bytes",
        fake_extract_features,
    )
    classifier = FruitClassifier(
        model_path=Path("model.json"),
        scaler_path=Path("scaler.joblib"),
    )
    classifier._model = FakeModel()
    classifier._scaler = FakeScaler()

    result = classifier.predict(b"image")

    assert result.status == "rotten"
    assert result.rawLabel == "rotten"
    assert result.confidence == 75.0
    assert result.probabilities == {"healthy": 25.0, "rotten": 75.0}
    assert result.featureShape == [EXPECTED_FEATURE_LENGTH]
    np.testing.assert_array_equal(classifier._scaler.seen, raw_feature.reshape(1, -1))
    assert classifier._model.seen[0, 0] == 1


def test_classifier_requires_scaler_file_for_prediction(monkeypatch, tmp_path):
    raw_feature = np.zeros(EXPECTED_FEATURE_LENGTH, dtype=np.float32)

    monkeypatch.setattr(
        "app.classifier.extract_features_from_image_bytes",
        lambda _image_bytes: ExtractedFeatures(vector=raw_feature, bbox=None),
    )

    class FakeModel:
        n_features_in_ = EXPECTED_FEATURE_LENGTH

    classifier = FruitClassifier(
        model_path=Path("model.json"),
        scaler_path=tmp_path / "missing-scaler.joblib",
    )
    classifier._model = FakeModel()

    with pytest.raises(FileNotFoundError, match="Scaler file not found"):
        classifier.predict(b"image")
