from dataclasses import dataclass
import os
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[3]
DEFAULT_MODEL_PATH = REPO_ROOT / "model_weights" / "color_lbp_xgboost_model.json"
DEFAULT_SCALER_PATH = REPO_ROOT / "model_weights" / "color_lbp_standard_scaler.joblib"
DEFAULT_CORS_ORIGINS = ("http://localhost:3500", "http://127.0.0.1:3500")


def _parse_csv_env(name: str, default: tuple[str, ...]) -> tuple[str, ...]:
    raw_value = os.getenv(name)
    if not raw_value:
        return default

    values = tuple(item.strip() for item in raw_value.split(",") if item.strip())
    return values or default


@dataclass(frozen=True)
class Settings:
    model_path: Path = Path(os.getenv("FRUITCHECK_MODEL_PATH", DEFAULT_MODEL_PATH))
    scaler_path: Path = Path(os.getenv("FRUITCHECK_SCALER_PATH", DEFAULT_SCALER_PATH))
    expected_feature_count: int = int(os.getenv("FRUITCHECK_EXPECTED_FEATURE_COUNT", "1122"))
    xgboost_n_jobs: int = int(os.getenv("FRUITCHECK_XGBOOST_N_JOBS", "1"))
    max_upload_size_bytes: int = int(os.getenv("FRUITCHECK_MAX_UPLOAD_BYTES", "10485760"))
    cors_origins: tuple[str, ...] = _parse_csv_env(
        "FRUITCHECK_CORS_ORIGINS",
        DEFAULT_CORS_ORIGINS,
    )


settings = Settings()
