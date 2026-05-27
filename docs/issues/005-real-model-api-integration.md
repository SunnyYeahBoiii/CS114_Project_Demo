# Issue 005: Integrate Web UI With Real FastAPI Classifier

Labels: ready-for-agent

---

## Parent

- PRD: FruitCheck Real Model API Integration

## What to build

Replace the current randomized classification mock with a real integration between the existing Next.js UI and the FastAPI classifier. The browser should keep posting images to the same classification endpoint. The Next.js endpoint should validate the uploaded image, proxy it to FastAPI, normalize success/error responses, and return the UI-compatible classification result.

The implementation should preserve the existing upload/camera/result user flow and should include a mock fallback mode for UI-only development.

## Key requirements

- Keep the existing UI service call shape: upload a single image file and receive a `ClassificationResult`.
- Forward valid JPEG, PNG, and WEBP uploads to the FastAPI classifier.
- Preserve required result fields: status, confidence, fruit name, condition, and suggestion.
- Add optional debug metadata support without forcing UI components to display it.
- Normalize FastAPI service errors into the UI error convention.
- Add timeout handling for slow classifier responses.
- Add local configuration for FastAPI base URL, timeout, mock fallback, and API CORS origins.
- Display unknown fruit type gracefully because the current model predicts freshness only.
- Keep FastAPI testable independently from the web UI.

## Acceptance criteria

- [ ] Uploading through the existing UI calls the Next.js classification endpoint.
- [ ] In normal mode, the Next.js classification endpoint proxies to FastAPI instead of returning random mock data.
- [ ] The UI renders a real `healthy` or `rotten` result returned from FastAPI.
- [ ] The proxy returns a clear error when FastAPI is unavailable.
- [ ] The proxy returns a clear error when FastAPI times out.
- [ ] Invalid image types are rejected before proxying.
- [ ] Oversized image files are rejected before proxying.
- [ ] The result screen does not misleadingly claim a fruit species when the backend returns unknown fruit type.
- [ ] Mock fallback can be enabled by environment configuration.
- [ ] FastAPI CORS origins are configurable for direct local API testing.
- [ ] FastAPI endpoint tests pass.
- [ ] Web lint, type check, and build pass.
- [ ] Manual E2E verification works through direct FastAPI and through the Next.js proxy.

## Testing notes

- Test public behavior rather than implementation details.
- Use dependency override or mocked upstream fetch for proxy tests.
- Keep direct FastAPI endpoint tests focused on HTTP behavior and response shape.
- Keep UI tests focused on state transitions and rendered result/error states.

## Out of scope

- Model retraining.
- Fruit species classification.
- Persistent scan history.
- Production deployment.
- Authentication.
- Batch image upload.
