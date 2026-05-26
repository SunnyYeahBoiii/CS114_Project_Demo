# PRD: FruitCheck AI - Mobile UI Implementation

**Status:** ready-for-agent
**Date:** 2026-05-26
**Author:** Auto-generated from plan conversation

---

## Problem Statement

Sinh viên/nhóm dự án CS114 cần xây dựng giao diện web mobile-only cho ứng dụng phân loại trái cây tươi/hỏng (FruitCheck AI). Hiện tại chỉ có 4 file HTML mockup tĩnh (Tailwind CDN) và một file DESIGN.md mô tả design system, nhưng chưa có implementation thực tế nào trong `apps/web` (vẫn là template Turborepo mặc định). Ứng dụng cần sẵn sàng nối API phân loại ảnh bằng ML model khi model sẵn sàng.

## Solution

Triển khai toàn bộ UI mobile-only vào `apps/web` (Next.js 16 App Router, React 19) dựa trên 4 màn HTML mockup có sẵn trong design system. UI được xây dựng theo kiến trúc component-based với state machine rõ ràng, service layer trừu tượng hóa API call, và mock endpoint để có thể demo ngay lập tức. Khi model ML sẵn sàng, chỉ cần thay endpoint trong service layer.

## User Stories

1. As a user, I want to open the app and see a clean home screen with upload options, so that I immediately understand what the app does.
2. As a user, I want to upload a fruit image by tapping the upload card, so that I can select a photo from my device gallery.
3. As a user, I want to drag and drop an image onto the upload area, so that I can quickly provide input without navigating file dialogs.
4. As a user, I want to see supported file formats (JPG, PNG, WEBP) noted on the upload card, so that I know which files are accepted.
5. As a user, I want to tap a "Camera" button to open a camera viewfinder, so that I can take a fresh photo of a fruit.
6. As a user, I want to see a live camera feed with a focus guide in the center, so that I know where to position the fruit.
7. As a user, I want to see grid overlay lines (rule of thirds) on the camera viewfinder, so that I can compose a good photo.
8. As a user, I want to tap a shutter button to capture a photo from the camera, so that I can use it for classification.
9. As a user, I want to toggle flash on/off while using the camera, so that I can take photos in low-light conditions.
10. As a user, I want to switch between front and rear camera, so that I can choose the best angle.
11. As a user, I want to close the camera screen and go back to home, so that I can choose a different input method.
12. As a user, I want to preview my selected/captured image before classification, so that I can verify it's the right photo.
13. As a user, I want to see instruction text ("Nhấn nút Phân loại ảnh để bắt đầu"), so that I know what to do next.
14. As a user, I want to tap "Phân loại ảnh" to start the analysis, so that I get a freshness classification.
15. As a user, I want to tap "Chọn ảnh khác" to go back and pick a different image, so that I'm not stuck with a bad photo.
16. As a user, I want to see a loading state while the image is being analyzed, so that I know the app is working.
17. As a user, I want to see the classification result (Tươi/Hỏng) displayed as a prominent badge on my image, so that I can quickly understand the outcome.
18. As a user, I want to see a confidence percentage with a progress bar, so that I understand how certain the model is.
19. As a user, I want the confidence bar to be green for healthy fruit and red/brown for rotten fruit, so that the result is visually intuitive.
20. As a user, I want to see detailed information (fruit type, condition, suggestion) below the result, so that I get actionable advice.
21. As a user, I want to tap "Kiểm tra ảnh mới" to start over with a new image, so that I can classify multiple fruits.
22. As a user, I want to tap "Lưu vào lịch sử" to save the result, so that I can review it later.
23. As a user, I want to see an error message if classification fails, so that I'm not left wondering what happened.
24. As a user, I want to retry classification after an error, so that temporary failures don't block me.
25. As a user, I want a bottom navigation bar with Home/History/Settings tabs, so that I can navigate the app.
26. As a user, I want the active nav tab to be visually highlighted, so that I know where I am.
27. As a user, I want the app to feel native on mobile with proper touch targets and transitions, so that it's pleasant to use.
28. As a user, I want the camera screen to be full-screen without navigation bars, so that I have maximum viewfinder space.
29. As a user, I want helpful tips on the home screen about taking good photos, so that I get better classification results.
30. As a user, I want the app to show the FruitCheck AI brand name in the header, so that I recognize the product.
31. As a user viewing on desktop, I want the app centered with a max-width mobile frame, so that it still looks intentional on larger screens.

## Implementation Decisions

### Architecture

- **Monorepo structure preserved:** Implementation goes into `apps/web` within the existing Turborepo setup. `packages/ui` is not modified because FruitCheck-specific components don't belong in a shared library yet.
- **Next.js App Router:** Two routes: `/` (home with upload/preview/result flow) and `/camera` (full-screen camera capture). The home route manages state transitions internally rather than using separate routes for each state, because the flow is linear and tightly coupled.
- **Server/Client component boundary:** Layout shell (TopAppBar, metadata) is Server Component. All interactive screens are Client Components (`"use client"`). This maximizes initial render performance while keeping interactivity where needed.

### Styling

- **Tailwind CSS v4** added to `apps/web` with `@tailwindcss/postcss`. Design tokens from DESIGN.md mapped as `@theme` CSS custom properties in `globals.css`. This replaces the existing CSS Modules approach entirely.
- **Inter font** loaded via `next/font/google`, replacing Geist. Single font family for all typography levels.
- **Material Symbols Outlined** icons loaded via Google Fonts CDN `<link>` in root layout, matching the mockup icon set exactly.
- **Mobile-first container:** Body constrained to `max-width: 640px` centered with `box-shadow` to simulate mobile device frame on desktop.

### State Management

- **Single `useReducer` state machine** in `useClassification` hook manages the entire classification flow:

```typescript
type AppState = "idle" | "selected" | "analyzing" | "result" | "error";

type Action =
  | { type: "SELECT_FILE"; file: File }
  | { type: "PREDICT" }
  | { type: "SUCCESS"; result: ClassificationResult }
  | { type: "ERROR"; error: string }
  | { type: "RESET" }
  | { type: "RETRY" };

interface State {
  appState: AppState;
  selectedFile: File | null;
  previewUrl: string | null;
  result: ClassificationResult | null;
  error: string | null;
}
```

This was chosen over multiple `useState` calls because the states are mutually exclusive and transitions are well-defined. The reducer makes invalid states unrepresentable.

### API Contract

- **Service layer** (`classification-service.ts`) exports `classifyImage(file: File): Promise<ClassificationResult>` that POSTs `FormData` to `/api/classify`.
- **API route** (`/api/classify/route.ts`) validates file type/size and returns:

```typescript
interface ClassificationResult {
  status: "healthy" | "rotten";
  confidence: number; // 0-100
  fruitName: string;
  condition: string;
  suggestion: string;
}
```

- Mock endpoint returns randomized results with 1.5s simulated delay. The swap point for real model inference is clearly marked in the route handler.

### Camera

- `navigator.mediaDevices.getUserMedia` with `facingMode: "environment"` as default.
- Canvas-based snapshot: draw video frame to offscreen canvas, call `toBlob("image/jpeg", 0.9)`.
- Captured photo passed back to home screen. Two viable patterns: (a) store in a lightweight shared context, or (b) use `URL.createObjectURL` and pass via router state. Decision deferred to implementation, both are equivalent for this scope.
- Video tracks stopped on unmount via `useEffect` cleanup.

### Modules

1. **Design Token Layer** - `globals.css` with `@theme` block mapping all DESIGN.md tokens to Tailwind
2. **UI Component Library** - 8 presentational components under `components/ui/`
3. **Classification Service** - `lib/classification-service.ts` with single `classifyImage` export
4. **Classification State Machine** - `hooks/use-classification.ts` with `useReducer`
5. **Image Input Module** - File upload handlers (drag-drop + input) in HomeScreen, camera capture in CameraCapture
6. **Screen Compositions** - 4 screen components under `components/screens/`
7. **API Route** - `app/api/classify/route.ts` with mock response
8. **App Shell / Navigation** - `app/layout.tsx` + TopAppBar + BottomNavBar

## Testing Decisions

Testing is **out of scope** for this phase. The priority is to complete the UI implementation and validate visual fidelity against the HTML mockups. Testing will be addressed in a subsequent phase once the UI is stable and the real classification API is integrated.

When tests are added later, the recommended approach:
- **Classification Service:** Unit test the `classifyImage` function with mocked fetch. Verify it sends correct FormData, handles success/error responses, and respects timeout.
- **State Machine Hook:** Unit test the reducer transitions: verify each action produces the expected state, verify invalid transitions are handled.
- **API Route:** Integration test the POST handler with various file types, sizes, and edge cases.

## Out of Scope

- **Real ML model integration:** The API route returns mock data. Connecting to an actual classification model is a separate task.
- **History screen:** The bottom nav includes a History tab, but the history feature (persisting past results) is not implemented. The "Lưu vào lịch sử" button will be present but non-functional (or show a toast).
- **Settings screen:** The Settings tab is present in navigation but routes to a placeholder.
- **Dark mode:** The mockups include some `dark:` Tailwind classes but dark mode is not a priority. Light mode only for this phase.
- **Push notifications / PWA:** No service worker, no offline support.
- **Authentication:** No user accounts, no login flow.
- **Internationalization:** UI text is hardcoded in Vietnamese as per mockups.
- **Backend deployment:** No deployment pipeline. Local development only.
- **Tests:** As noted above, deferred to a later phase.

## Further Notes

- The 4 HTML mockup files in `stitch_fruitfresh_ai_design_system/` serve as the visual source of truth. Each screen's Tailwind classes should be translated faithfully, not reinterpreted.
- The monorepo uses `bun` as package manager (`packageManager: "bun@1.3.13"`). All install commands should use `bun add`.
- `packages/ui` contains template components (Button, Card, Code) that are unrelated to FruitCheck. They can be left as-is; FruitCheck components live in `apps/web/components/`.
- Camera API (`getUserMedia`) requires HTTPS in production. During local development, `localhost` is exempt from this requirement.
- The confidence bar color logic: `healthy` uses primary-container green (`#22c55e`), `rotten` uses danger red (`#B91C1C`) or rotten-dark brown (`#7C2D12`).
