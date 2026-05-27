# FruitCheck API

FastAPI service for the notebook pipeline in `model_weights/machine-learning (2) (1).ipynb`.

The runtime path is:

1. Decode uploaded image with EXIF correction.
2. Convert to RGB and resize to `224x224`.
3. Extract notebook-matching `color_lbp` features: RGB/HSV color histograms and multi-scale LBP.
4. Transform the `1122`-length feature row with the fitted `StandardScaler`.
5. Load `model_weights/color_lbp_xgboost_model.json` and return `healthy` or `rotten`.

The XGBoost JSON model is present in `model_weights/`. The scaler must be exported from the same notebook training run as `model_weights/color_lbp_standard_scaler.joblib`; without it the API returns a clear `503` because predictions would not match training.

## Run

Start the API service:

```bash
cd apps/api
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

Start the web UI in a second terminal:

```bash
cp apps/web/.env.example apps/web/.env.local
bun --cwd apps/web run dev
```

Or start both the web UI and API from the repo root:

```bash
bun dev
```

Local URLs:

- Web: `http://localhost:3500`
- API: `http://127.0.0.1:8000`
- API docs: `http://127.0.0.1:8000/docs`

For UI-only development without the Python model service:

```bash
FRUITCHECK_USE_MOCK_CLASSIFIER=true
```

## Endpoint

`POST /classify`

Multipart form field:

- `file`: JPEG, PNG, or WEBP image.

Response:

```json
{
  "status": "healthy",
  "confidence": 97.5,
  "fruitName": "Unknown",
  "condition": "Fresh / healthy",
  "suggestion": "Fruit looks safe to use.",
  "rawLabel": "fresh",
  "modelName": "color_lbp_xgboost_model.json",
  "probabilities": {
    "healthy": 97.5,
    "rotten": 2.5
  },
  "bbox": null,
  "featureShape": [1122]
}
```

Override model and scaler paths with:

```bash
export FRUITCHECK_MODEL_PATH=/absolute/path/to/color_lbp_xgboost_model.json
export FRUITCHECK_SCALER_PATH=/absolute/path/to/color_lbp_standard_scaler.joblib
export FRUITCHECK_XGBOOST_N_JOBS=1
```

Configure direct API CORS origins with:

```bash
export FRUITCHECK_CORS_ORIGINS=http://localhost:3500,http://127.0.0.1:3500
```

Debug one image:

```bash
cd apps/api
.venv/bin/python scripts/debug_classification.py /path/to/fruit.jpg
```
