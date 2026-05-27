# Integrate Web UI With FastAPI Implementation Plan

## Overview

Integrate the existing Next.js FruitCheck UI with the new FastAPI classifier in `apps/api`. The browser should keep calling `/api/classify`; the Next.js route becomes a backend-for-frontend proxy that validates uploads, forwards multipart form data to FastAPI, normalizes errors, and returns the existing `ClassificationResult` shape to the UI.

## Current State Analysis

- `apps/web/lib/classification-service.ts` already posts `FormData` to `/api/classify`.
- `apps/web/app/api/classify/route.ts` is still a mock route that returns randomized `healthy` / `rotten` results.
- `apps/web/lib/types.ts` defines the UI contract with `status`, `confidence`, `fruitName`, `condition`, and `suggestion`.
- `apps/api/app/routes.py` exposes FastAPI `POST /classify` and accepts multipart field `file`.
- `apps/api/app/schemas.py` returns the UI fields plus optional debug fields: `rawLabel`, `modelName`, `probabilities`, `bbox`, and `featureShape`.
- `apps/api/pyproject.toml` declares the Python runtime dependencies, but local real inference still needs those dependencies installed.

## Documentation Findings

- Next.js 16 supports using `NEXT_PUBLIC_` environment variables in client code, but server-only route handlers can use unprefixed environment variables.
- Next.js route handlers can proxy requests to external backends by creating a new upstream `Request` or by forwarding a reconstructed `FormData`.
- Next.js `rewrites()` can proxy `/api/:path*` to an external backend, but a route handler is better here because it preserves existing validation and normalizes FastAPI errors.
- FastAPI CORS middleware is available if the browser calls FastAPI directly, but the BFF proxy path avoids browser CORS during normal UI use.

## Desired End State

- User uploads/captures an image in the existing UI.
- `classifyImage(file)` still sends `POST /api/classify`.
- Next.js validates file type/size, then forwards the image to `FRUITCHECK_API_BASE_URL/classify`.
- FastAPI runs the color_lbp + StandardScaler + XGBoost pipeline and returns real classification data.
- The UI renders the real result without visual regressions.
- If FastAPI is down or returns an error, the UI shows a Vietnamese error message through the existing error state.
- Developers can optionally enable a mock fallback for UI-only development.

## What We Are Not Doing

- Not retraining or changing model weights.
- Not adding fruit-type classification; the current model only predicts freshness. `fruitName` remains `Unknown` or a localized fallback.
- Not replacing the Next.js UI flow.
- Not deploying services.
- Not adding persistent history.

## Architecture

Use a BFF proxy:

```text
Browser UI
  -> Next.js /api/classify
      -> FastAPI http://127.0.0.1:8000/classify
          -> feature extraction + model prediction
      <- normalized JSON/error
  <- ClassificationResult
```

Reasoning: this keeps the browser contract stable, avoids direct CORS concerns, keeps validation close to the UI, and gives one place to translate FastAPI `{detail: ...}` errors into the UI's `{error: ...}` convention.

## Phase 1: Stabilize Contracts

### Task 1: Extend Web Types For FastAPI Metadata

**Files**

- Modify: `apps/web/lib/types.ts`
- Optional test/manual check: `bun --cwd apps/web run check-types`

**Steps**

- [ ] Add optional fields to `ClassificationResult`:
  - `rawLabel?: string | null`
  - `modelName?: string | null`
  - `probabilities?: Record<string, number> | null`
  - `bbox?: [number, number, number, number] | null`
  - `featureShape?: number[] | null`
- [ ] Keep existing required fields unchanged so current UI components continue to compile.
- [ ] Run `bun --cwd apps/web run check-types`.

### Task 2: Add API Error Type Handling

**Files**

- Modify: `apps/web/lib/classification-service.ts`

**Steps**

- [ ] Extend error parsing to support both Next mock/proxy errors and FastAPI errors:
  - Next route shape: `{ error: string }`
  - FastAPI shape: `{ detail: string | Array<unknown> }`
- [ ] Keep `classifyImage(file)` calling `/api/classify`.
- [ ] Do not set `Content-Type` manually; browser/fetch must set multipart boundary from `FormData`.
- [ ] Run `bun --cwd apps/web run check-types`.

## Phase 2: Replace Mock Route With FastAPI Proxy

### Task 3: Implement Server-Side Proxy Route

**Files**

- Modify: `apps/web/app/api/classify/route.ts`
- Create: `apps/web/.env.example`

**Environment**

```bash
FRUITCHECK_API_BASE_URL=http://127.0.0.1:8000
FRUITCHECK_API_TIMEOUT_MS=30000
FRUITCHECK_USE_MOCK_CLASSIFIER=false
```

**Steps**

- [ ] Keep `POST(request: Request)` route signature.
- [ ] Parse `request.formData()`.
- [ ] Read `file` and run existing `getImageValidationError(file)`.
- [ ] If `FRUITCHECK_USE_MOCK_CLASSIFIER === "true"`, keep the current randomized mock response in a small helper function.
- [ ] Otherwise create a new `FormData`, append the uploaded file, and `fetch(`${baseUrl}/classify`, { method: "POST", body: upstreamFormData, signal })`.
- [ ] Add timeout with `AbortController`.
- [ ] On upstream success, return `NextResponse.json(await upstream.json())`.
- [ ] On upstream failure, normalize:
  - FastAPI `{ detail: "..." }` -> `{ error: "..." }`
  - network failure -> `{ error: "Không kết nối được dịch vụ phân loại ảnh." }`
  - timeout -> `{ error: "Dịch vụ phân loại ảnh phản hồi quá lâu." }`
- [ ] Preserve HTTP status where useful: `400`, `413`, `415`, `422`, `503`.
- [ ] Run `bun --cwd apps/web run lint` and `bun --cwd apps/web run check-types`.

### Task 4: Local API Origin Hardening

**Files**

- Modify: `apps/api/app/main.py`
- Create: `apps/api/.env.example`

**Steps**

- [ ] Replace wildcard CORS with env-driven origins for direct API access:
  - default `http://localhost:3500,http://127.0.0.1:3500`
- [ ] Keep CORS permissive enough for local direct testing, but not `allow_origins=["*"]` by default.
- [ ] Add `FRUITCHECK_CORS_ORIGINS` example to `apps/api/.env.example`.
- [ ] Run `python3 -m pytest apps/api/tests/test_classify_endpoint.py -q`.

## Phase 3: UI Result Polish For Real Model Limits

### Task 5: Display Unknown Fruit Name Gracefully

**Files**

- Modify: `apps/web/components/ui/ResultView.tsx`

**Steps**

- [ ] If `fruitName` is `"Unknown"` or empty, display `Chưa xác định loại trái cây`.
- [ ] Keep the image `alt` text meaningful, e.g. `Ảnh trái cây đã phân tích`.
- [ ] Keep confidence clamped in the progress bar: `Math.max(0, Math.min(100, confidence))`.
- [ ] Do not add visible technical debug metadata to the main result UI.
- [ ] Run `bun --cwd apps/web run lint` and `bun --cwd apps/web run check-types`.

## Phase 4: Developer Workflow

### Task 6: Document Two-Service Local Run

**Files**

- Modify: `apps/api/README.md`
- Modify or create: root `README.md` only if one already exists and is used for dev workflow.

**Steps**

- [ ] Document Python setup:

```bash
cd apps/api
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

- [ ] Document web setup:

```bash
cp apps/web/.env.example apps/web/.env.local
bun --cwd apps/web run dev
```

- [ ] Document URLs:
  - Web: `http://localhost:3500`
  - API: `http://127.0.0.1:8000`
  - API docs: `http://127.0.0.1:8000/docs`
- [ ] Document mock fallback:

```bash
FRUITCHECK_USE_MOCK_CLASSIFIER=true
```

## Phase 5: Integration Verification

### Task 7: Test API Unit Path

**Command**

```bash
python3 -m pytest apps/api/tests/test_classify_endpoint.py -q
python3 -m compileall -q apps/api/app
```

**Expected**

- Endpoint tests pass.
- Compile command exits with no syntax errors.

### Task 8: Test Web Compile Path

**Command**

```bash
bun --cwd apps/web run lint
bun --cwd apps/web run check-types
bun --cwd apps/web run build
```

**Expected**

- No lint failures.
- TypeScript succeeds.
- Next build succeeds.

### Task 9: Test End-To-End Proxy Path

**Precondition**

- Python dependencies installed.
- FastAPI running on port `8000`.
- Next.js running on port `3500`.

**Commands**

```bash
curl http://127.0.0.1:8000/health
curl -F "file=@/path/to/test-fruit.jpg" http://127.0.0.1:8000/classify
curl -F "file=@/path/to/test-fruit.jpg" http://localhost:3500/api/classify
```

**Expected**

- Health returns `{"status":"ok"}`.
- Direct FastAPI classification returns `status`, `confidence`, `condition`, `suggestion`.
- Next proxy classification returns the same UI-compatible shape.
- Uploading via browser UI reaches the result screen with real model output.

## Implementation Order

1. Contract fields and error parsing.
2. Next route proxy with mock fallback.
3. API CORS env hardening.
4. ResultView unknown-name polish.
5. README/env docs.
6. Unit, type, build, and manual E2E verification.

## Risks

- Local real inference requires Python ML dependencies that are not installed in the current environment.
- Model inference requires the XGBoost JSON artifact and the matching fitted `StandardScaler` joblib artifact.
- FastAPI `fruitName` is intentionally unknown because the notebook model is binary freshness-only.
- Uploading very large files through Next route and FastAPI duplicates memory once; current 10MB limit is acceptable for this app.

## Success Criteria

- The mock Next route no longer randomizes results in normal mode.
- Existing UI flow works without changing user interaction.
- `/api/classify` in Next acts as the stable UI endpoint.
- FastAPI remains independently testable.
- `bun --cwd apps/web run lint`, `bun --cwd apps/web run check-types`, `bun --cwd apps/web run build`, and API pytest pass.
