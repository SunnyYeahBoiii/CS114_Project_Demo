# Review Notebook: Color LBP XGBoost Pipeline

Notebook reviewed: `model_weights/machine-learning (2) (1).ipynb`

## Pipeline Gốc

Notebook xây pipeline theo thứ tự:

1. Scan dataset `fruitvision`.
2. Suy luận nhãn nhị phân `fresh` / `rotten` từ tên thư mục/đường dẫn.
3. Đọc ảnh bằng Pillow, convert RGB.
4. Resize ảnh trực tiếp về `224x224`; không crop trong pipeline train mới.
5. Trích đặc trưng `color_lbp`:
   - RGB histogram: `32` bins cho mỗi kênh.
   - HSV histogram: `32` bins cho mỗi kênh.
   - Color stats: mean/std/min/max cho mỗi kênh RGB.
   - Multi-scale LBP `uniform` với scales `(8,1)`, `(16,2)`, `(24,3)`.
   - Spatial LBP grid `4x4` cộng global LBP histogram.
6. Ghép vector `color + LBP` thành feature vector kích thước `1122`.
7. Fit `StandardScaler` trên train features, transform train/valid/test features.
8. Train XGBoost với:
   - `objective="binary:logistic"`
   - `n_estimators=300`
   - `max_depth=5`
   - `learning_rate=0.05`
   - `subsample=0.9`
   - `colsample_bytree=0.9`
   - `tree_method="hist"`
   - `scale_pos_weight` dựa trên class imbalance và rotten multiplier.
9. Export model JSON: `model_weights/color_lbp_xgboost_model.json`.

## Điểm Quan Trọng Khi Chuyển Sang API

- Runtime phải match pipeline train: EXIF-aware decode -> RGB -> resize `224x224` -> `color_lbp` 1122 features -> scaler -> XGBoost.
- `StandardScaler` là một phần của inference pipeline, dù không phải image feature extractor. Thiếu scaler thì prediction lệch distribution train.
- Notebook dùng nhãn `fresh` / `rotten`; UI contract dùng `healthy` / `rotten`. API map `fresh` thành `healthy`, đồng thời trả `rawLabel` để debug.
- Dataset/model hiện chỉ phân loại tình trạng trái cây, không phân loại loại trái cây. Vì vậy `fruitName` trong endpoint là `"Unknown"`.
- Confidence lấy từ `predict_proba`: class `0` là healthy/fresh, class `1` là rotten.

## API Mapping Đã Tạo

- Feature extraction: `apps/api/app/feature_extraction.py`
- Model wrapper: `apps/api/app/classifier.py`
- FastAPI route: `POST /classify` trong `apps/api/app/routes.py`
- App entrypoint: `apps/api/app/main.py`

Endpoint nhận multipart field `file` với JPEG/PNG/WEBP và trả response tương thích contract frontend:

- `status`: `healthy` hoặc `rotten`
- `confidence`: số 0-100
- `fruitName`
- `condition`
- `suggestion`
- metadata debug: `rawLabel`, `modelName`, `probabilities`, `bbox`, `featureShape`

## Rủi Ro Còn Lại

- `model_weights/color_lbp_standard_scaler.joblib` chưa có trong repo. Cần export từ cùng notebook training run bằng `joblib.dump(xgb_scaler, "color_lbp_standard_scaler.joblib")`.
- API hiện cố ý trả `503` nếu thiếu scaler, vì dự đoán bằng raw feature không đúng với training.
- Model binary không nhận diện loại trái cây, nên `fruitName` cần model khác hoặc metadata đầu vào nếu UI muốn hiển thị chính xác.
