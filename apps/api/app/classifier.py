import math
from pathlib import Path
from typing import Any

import numpy as np

from app.config import settings
from app.feature_extraction import extract_features_from_image_bytes
from app.schemas import ClassificationResult, FruitStatus


LABEL_NAMES = {0: "fresh", 1: "rotten"}
XGBOOST_MODEL_SUFFIXES = {".json", ".ubj"}


class ModelDependencyError(RuntimeError):
    pass


class FruitClassifier:
    def __init__(
        self,
        model_path: Path | None = None,
        scaler_path: Path | None = None,
        model_name: str | None = None,
    ):
        self.model_path = model_path or settings.model_path
        self.scaler_path = scaler_path or settings.scaler_path
        self.model_name = model_name or self.model_path.name
        self._model: Any | None = None
        self._scaler: Any | None = None

    @property
    def model(self) -> Any:
        if self._model is None:
            self._model = self._load_model()
        return self._model

    @property
    def scaler(self) -> Any:
        if self._scaler is None:
            self._scaler = self._load_scaler()
        return self._scaler

    def _load_model(self) -> Any:
        if not self.model_path.exists():
            raise FileNotFoundError(f"Model file not found: {self.model_path}")

        if self.model_path.suffix.lower() in XGBOOST_MODEL_SUFFIXES:
            try:
                import xgboost as xgb
            except ImportError as exc:
                raise ModelDependencyError(
                    "xgboost is required to load the XGBoost JSON model."
                ) from exc

            model = xgb.XGBClassifier(n_jobs=settings.xgboost_n_jobs)
            model.load_model(str(self.model_path))
            return model

        try:
            import joblib
        except ImportError as exc:
            raise ModelDependencyError("joblib is required to load the model.") from exc

        return joblib.load(self.model_path)

    def _load_scaler(self) -> Any:
        if not self.scaler_path.exists():
            raise FileNotFoundError(f"Scaler file not found: {self.scaler_path}")

        try:
            import joblib
        except ImportError as exc:
            raise ModelDependencyError("joblib is required to load the scaler.") from exc

        scaler = joblib.load(self.scaler_path)
        if not hasattr(scaler, "transform"):
            raise ModelDependencyError(
                f"Scaler file does not expose transform(): {self.scaler_path}"
            )
        return scaler

    def predict(self, image_bytes: bytes, filename: str | None = None) -> ClassificationResult:
        del filename
        extracted = extract_features_from_image_bytes(image_bytes)
        feature_row = extracted.vector.reshape(1, -1)
        self._validate_feature_width(feature_row)
        scaled_feature_row = np.asarray(self.scaler.transform(feature_row), dtype=np.float32)

        raw_prediction = self._prediction_scalar(self.model.predict(scaled_feature_row))
        raw_label = self._raw_label(raw_prediction)
        status = self._status_from_raw_label(raw_label)
        probabilities = self._probabilities(scaled_feature_row)
        confidence = self._confidence(status, probabilities)

        return ClassificationResult(
            status=status,
            confidence=confidence,
            fruitName="Unknown",
            condition=self._condition(status),
            suggestion=self._suggestion(status),
            rawLabel=raw_label,
            modelName=self.model_name,
            probabilities=probabilities,
            bbox=extracted.bbox,
            featureShape=[int(feature_row.shape[1])],
        )

    def _validate_feature_width(self, feature_row: np.ndarray) -> None:
        model_width = getattr(self.model, "n_features_in_", None)
        expected_width = int(model_width or settings.expected_feature_count)
        actual_width = int(feature_row.shape[1])
        if actual_width != expected_width:
            raise ValueError(
                f"Feature vector width {actual_width} does not match model width "
                f"{expected_width}."
            )

    def _probabilities(self, feature_row: np.ndarray) -> dict[str, float] | None:
        if hasattr(self.model, "predict_proba"):
            try:
                raw_probabilities = np.asarray(self.model.predict_proba(feature_row)).ravel()
                classes = getattr(self.model, "classes_", range(len(raw_probabilities)))
                return self._map_probabilities(classes, raw_probabilities)
            except Exception:
                return None

        if hasattr(self.model, "decision_function"):
            try:
                scores = np.asarray(self.model.decision_function(feature_row)).ravel()
                classes = getattr(self.model, "classes_", [0, 1])
                return self._scores_to_probabilities(classes, scores)
            except Exception:
                return None

        return None

    def _map_probabilities(
        self, classes: Any, raw_probabilities: np.ndarray
    ) -> dict[str, float]:
        probabilities: dict[str, float] = {}
        for raw_class, probability in zip(list(classes), raw_probabilities, strict=False):
            status = self._status_from_raw_label(self._raw_label(raw_class))
            probabilities[status] = round(float(probability) * 100.0, 2)
        return probabilities

    def _scores_to_probabilities(self, classes: Any, scores: np.ndarray) -> dict[str, float]:
        if scores.size == 1:
            positive_score = float(scores[0])
            positive_probability = 1.0 / (1.0 + math.exp(-positive_score))
            class_values = list(classes)
            if len(class_values) < 2:
                class_values = [0, 1]
            negative_status = self._status_from_raw_label(self._raw_label(class_values[0]))
            positive_status = self._status_from_raw_label(self._raw_label(class_values[1]))
            return {
                negative_status: round((1.0 - positive_probability) * 100.0, 2),
                positive_status: round(positive_probability * 100.0, 2),
            }

        shifted = scores - np.max(scores)
        exp_scores = np.exp(shifted)
        probabilities = exp_scores / exp_scores.sum()
        return self._map_probabilities(classes, probabilities)

    @staticmethod
    def _prediction_scalar(value: Any) -> Any:
        array = np.asarray(value).ravel()
        if array.size == 0:
            raise ValueError("Model returned an empty prediction.")
        scalar = array[0]
        return scalar.item() if hasattr(scalar, "item") else scalar

    @staticmethod
    def _raw_label(value: Any) -> str:
        if isinstance(value, str):
            return value.lower()

        try:
            numeric_value = int(value)
        except (TypeError, ValueError):
            return str(value).lower()

        return LABEL_NAMES.get(numeric_value, str(numeric_value))

    @staticmethod
    def _status_from_raw_label(raw_label: str) -> FruitStatus:
        normalized = raw_label.lower()
        if normalized in {"fresh", "healthy", "0"}:
            return "healthy"
        if normalized in {"rotten", "unhealthy", "1"}:
            return "rotten"
        raise ValueError(f"Unsupported model label: {raw_label}")

    @staticmethod
    def _confidence(status: FruitStatus, probabilities: dict[str, float] | None) -> float:
        if probabilities and status in probabilities:
            return probabilities[status]
        return 0.0

    @staticmethod
    def _condition(status: FruitStatus) -> str:
        return "Fresh / healthy" if status == "healthy" else "Rotten"

    @staticmethod
    def _suggestion(status: FruitStatus) -> str:
        if status == "healthy":
            return "Fruit looks safe to use."
        return "Avoid eating this fruit and discard affected pieces."
