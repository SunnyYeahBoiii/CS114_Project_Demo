# PRD: FruitCheck Real Model API Integration

## Problem Statement

FruitCheck hiện có UI upload/camera và flow hiển thị kết quả phân loại, nhưng flow đó vẫn dựa trên mock API trả kết quả ngẫu nhiên. Người dùng không thể kiểm tra trái cây bằng model thật, còn nhóm phát triển chưa có một contract ổn định giữa giao diện Next.js và backend FastAPI vừa được tạo từ notebook color_lbp + XGBoost. Điều này làm demo chưa phản ánh năng lực thực tế của mô hình và gây khó kiểm thử end-to-end.

## Solution

Tích hợp UI hiện tại với backend FastAPI classifier. Người dùng vẫn thao tác như cũ: chọn ảnh hoặc chụp ảnh, xem preview, bấm phân loại, chờ xử lý, rồi nhận kết quả tươi/hỏng. Thay vì route mock random trong Next.js, ứng dụng dùng một backend-for-frontend proxy để chuyển ảnh sang FastAPI, nhận kết quả model thật, chuẩn hóa lỗi, và trả response tương thích với UI.

Giải pháp giữ UI contract hiện có để tránh thay đổi trải nghiệm người dùng, đồng thời cho phép bật mock fallback khi chỉ muốn phát triển giao diện mà chưa chạy được Python ML runtime.

## User Stories

1. As a FruitCheck user, I want to upload a fruit image and receive a real freshness prediction, so that the result reflects the trained model instead of random mock data.
2. As a FruitCheck user, I want to keep the same upload flow, so that the app remains familiar after the backend integration.
3. As a FruitCheck user, I want camera-captured images to use the same real classifier, so that upload and camera workflows behave consistently.
4. As a FruitCheck user, I want to see a healthy/rotten status, so that I can quickly decide whether a fruit is usable.
5. As a FruitCheck user, I want to see a confidence percentage, so that I understand how certain the model is.
6. As a FruitCheck user, I want the confidence bar to remain visually clear, so that I can scan the result quickly on mobile.
7. As a FruitCheck user, I want a readable condition message, so that the model result is translated into plain language.
8. As a FruitCheck user, I want a practical suggestion, so that I know whether to keep, use, or discard the fruit.
9. As a FruitCheck user, I want unsupported file types to be rejected before analysis, so that I get immediate feedback.
10. As a FruitCheck user, I want oversized images to be rejected with a clear message, so that I know how to fix the upload.
11. As a FruitCheck user, I want empty or corrupted images to produce a clear error, so that I do not mistake a technical failure for a model result.
12. As a FruitCheck user, I want the app to show an error when the classifier service is unavailable, so that I understand the issue is temporary.
13. As a FruitCheck user, I want the app to handle slow model responses, so that I am not left waiting indefinitely.
14. As a FruitCheck user, I want the result screen to avoid claiming a fruit type when the model does not predict fruit type, so that the app does not mislead me.
15. As a demo presenter, I want the UI to use the real FastAPI model, so that the demo can show actual inference.
16. As a demo presenter, I want a mock fallback mode, so that I can still demonstrate the UI if local ML dependencies are not installed.
17. As a frontend developer, I want the browser to keep calling the same classification endpoint, so that UI state management does not need to change.
18. As a frontend developer, I want the proxy route to normalize backend errors, so that the UI only needs one error-handling convention.
19. As a frontend developer, I want the result type to include optional debug metadata, so that future UI/debug surfaces can inspect model details without breaking current screens.
20. As a backend developer, I want FastAPI to remain independently callable, so that I can test model inference without the web app.
21. As a backend developer, I want upload validation to align with the UI, so that both layers enforce the same file constraints.
22. As a backend developer, I want CORS to be configurable, so that direct local API testing is possible without opening production origins broadly.
23. As a maintainer, I want the color_lbp feature extraction to be isolated behind a small interface, so that it can be tested or replaced without rewriting the API route.
24. As a maintainer, I want model loading and prediction to be isolated behind a classifier module, so that alternate model files can be swapped with minimal changes.
25. As a maintainer, I want the Next.js proxy to be isolated from UI components, so that network integration can evolve without touching presentation code.
26. As a tester, I want unit tests for validation and proxy behavior, so that broken API integration is caught before manual testing.
27. As a tester, I want direct API tests for the FastAPI endpoint, so that upload handling and response shape are verified.
28. As a tester, I want a manual end-to-end path through the browser, so that the upload, proxy, backend, and result screen are verified together.
29. As a project reviewer, I want the PRD and implementation plan to state model limitations, so that scope is clear.
30. As a project reviewer, I want the integration to preserve the existing mobile-first UI, so that real model support does not regress the design work.

## Implementation Decisions

- Use a backend-for-frontend proxy in the Next.js layer. The browser continues to call the existing classification endpoint, while the server-side route forwards valid multipart uploads to FastAPI.
- Keep the current UI service interface: `classifyImage(file)` returns a `ClassificationResult`.
- Preserve the required result fields: `status`, `confidence`, `fruitName`, `condition`, and `suggestion`.
- Extend the result contract with optional metadata fields for debugging and future UI use: raw model label, model name, probabilities, crop bounding box, and feature vector shape.
- Normalize model labels from the notebook: `fresh` maps to UI status `healthy`, and `rotten` maps to UI status `rotten`.
- Do not claim fruit-type recognition. The current model is binary freshness classification, so the UI should gracefully display an unknown fruit type when the backend cannot identify fruit species.
- Keep client-side validation for image type and size, and repeat validation at the server boundary before forwarding to FastAPI.
- Support only JPEG, PNG, and WEBP uploads for the integrated flow.
- Keep the 10MB upload limit used by the UI and API.
- Add a configurable FastAPI base URL for the Next.js proxy, defaulting to local development.
- Add a configurable request timeout for model calls to prevent hanging requests.
- Add a configurable mock classifier mode for UI-only development and demos where the Python ML runtime is unavailable.
- Keep FastAPI independently runnable and testable through its own health and classification endpoints.
- Keep feature extraction as a deep module with a small interface: image bytes in, feature vector plus crop metadata out.
- Keep model prediction as a deep module with a small interface: image bytes in, UI-compatible classification result out.
- Keep UI presentation components focused on rendering state, not transport or model details.
- Harden CORS on the FastAPI app using configurable local web origins instead of a wildcard default.
- Treat FastAPI errors as upstream service errors in the Next.js proxy and translate them into Vietnamese UI messages.
- Use the existing reducer-driven UI state machine; no new application state model is required.
- Preserve current mobile-first result screen behavior, including status badge, confidence bar, condition, suggestion, reset, and history placeholder actions.

## Testing Decisions

- Tests should verify external behavior, not implementation details. Good tests should call public module interfaces or HTTP endpoints and assert observable responses.
- The FastAPI classification endpoint should have tests for unsupported file type rejection and successful response shape through dependency override.
- The Next.js classification proxy should have tests or equivalent integration checks for missing file, invalid file, upstream success, upstream validation error, upstream service unavailable, and timeout.
- The frontend service should be tested through its observable behavior: it sends multipart form data and throws a readable error for non-OK responses.
- The UI hook should remain covered by behavior checks around state transitions: selected, analyzing, result, error, reset, and retry.
- The result presentation should be checked for unknown fruit display and confidence clamping.
- Manual E2E verification should cover direct FastAPI health, direct FastAPI classification, Next.js proxy classification, and browser upload-to-result flow.
- Existing codebase prior art includes API endpoint tests in the new FastAPI test suite and type/build checks in the web app.
- Verification commands should include FastAPI unit tests, Python compile checks, web lint, web type checks, and web production build.

## Out of Scope

- Retraining the model.
- Changing the model architecture or feature extraction approach.
- Adding fruit species classification.
- Adding persistent classification history.
- Deploying the web or API services.
- Replacing the existing mobile UI design.
- Adding authentication or user accounts.
- Adding batch upload.
- Adding image annotation UI for the crop bounding box.
- Adding a production model registry.

## Further Notes

- The model pipeline comes from the reviewed notebook: EXIF-aware image decode, RGB resize to `224x224`, `color_lbp` feature extraction, fitted `StandardScaler`, and XGBoost JSON inference.
- The expected feature vector size from the notebook pipeline is `1122`.
- Local real inference requires Python ML dependencies such as Pillow, scikit-image, scikit-learn/joblib, and XGBoost. OpenCV is still used by the debug script for writing preview images.
- The integration plan already recommends BFF proxying over direct browser-to-FastAPI calls because it keeps the browser contract stable and avoids client-side CORS complexity.
- The `ready-for-agent` issue should be implemented after the API scaffold exists and before replacing the mock route in production-facing demos.
