# Model Weights

Required runtime artifacts:

- `color_lbp_xgboost_model.json`: XGBoost model saved from the notebook.
- `color_lbp_standard_scaler.joblib`: fitted `StandardScaler` from the same training run.

The scaler is required because the notebook trains XGBoost on scaled `color_lbp` features:

```python
import joblib

joblib.dump(xgb_scaler, "color_lbp_standard_scaler.joblib")
```

Without the scaler, the API intentionally returns a service-unavailable error instead of producing predictions on the wrong feature distribution.
