# Issue 002: Image Upload -> Preview -> Mock Classification (Core Flow)

**Status:** done
**Type:** AFK
**Priority:** P0

## Parent

[PRD: FruitCheck AI - Mobile UI Implementation](../PRD-fruitcheck-ai-ui.md)

## What to build

Implement the complete core classification flow end-to-end: user selects an image (via click-to-browse or drag-and-drop), sees a preview, taps "Phan loai anh," waits during a loading state, and sees the classification result with confidence bar and detail info.

This requires building:
- The **types** for the classification domain (`FruitStatus`, `ClassificationResult`, `AppState`)
- A **classification service** that abstracts the API call behind a `classifyImage(file)` function
- A **mock API route** at `/api/classify` that validates file type/size and returns randomized healthy/rotten results with a simulated delay
- A **`useClassification` hook** using `useReducer` to manage the state machine (idle -> selected -> analyzing -> result)
- The **HomeScreen** client component that orchestrates all states
- **UploadCard** with hidden file input (click) and drag-and-drop handlers
- **TipsSection** with photo tips
- **ImagePreview** screen showing the selected image with "Phan loai anh" and "Chon anh khac" buttons
- **LoadingSpinner** for the analyzing state
- **ResultView** with result hero card (image + status badge overlay), confidence bar (green for healthy, red/brown for rotten), detailed info list (fruit type, condition, suggestion), and action buttons

The state machine reducer shape from the PRD prototype:

```typescript
type AppState = "idle" | "selected" | "analyzing" | "result" | "error";

type Action =
  | { type: "SELECT_FILE"; file: File }
  | { type: "PREDICT" }
  | { type: "SUCCESS"; result: ClassificationResult }
  | { type: "ERROR"; error: string }
  | { type: "RESET" }
  | { type: "RETRY" };
```

## Acceptance criteria

- [x] Tapping the upload card opens a native file picker filtered to JPG/PNG/WEBP
- [x] Dragging an image file onto the upload card highlights it and dropping triggers file selection
- [x] Selected image shows a preview in a rounded container (aspect-square, max 400px)
- [x] "Phan loai anh" button triggers classification; "Chon anh khac" returns to idle state
- [x] Loading spinner/overlay appears during the analyzing state
- [x] Mock API returns a result after ~1.5s delay with randomized healthy/rotten status and 85-99% confidence
- [x] Result view shows status badge (TUOI/HONG) overlaid on the image
- [x] Confidence bar renders with correct color (green for healthy, red for rotten) and percentage label
- [x] Detailed info section shows fruit name, condition, and suggestion with Material Symbols icons
- [x] "Kiem tra anh moi" button resets to idle state
- [x] All UI matches the visual style of the HTML mockups (colors, spacing, typography, border-radius)
- [x] `bun run lint` and `bun run check-types` pass

## Blocked by

- Issue 001: App Shell + Design System Foundation
