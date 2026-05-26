# Issue 003: Camera Capture Flow

**Status:** done
**Type:** AFK
**Priority:** P1

## Parent

[PRD: FruitCheck AI - Mobile UI Implementation](../PRD-fruitcheck-ai-ui.md)

## What to build

Add a camera capture route (`/camera`) that opens a full-screen dark viewfinder using the device camera, lets the user take a photo, and feeds the captured image into the existing classification flow from Issue 002.

The camera screen has a distinct layout: full-screen dark background, no TopAppBar or BottomNavBar. It includes:
- A **live video feed** from `navigator.mediaDevices.getUserMedia` with rear camera (`facingMode: "environment"`) as default
- **Viewfinder overlay** with rule-of-thirds grid lines and center focus brackets (corner accents)
- **Instruction text** in a frosted-glass pill: "Hay dat trai cay vao giua khung hinh va dam bao du anh sang"
- **Top controls:** close button (navigates back to home), flash toggle, settings button
- **Bottom controls:** gallery thumbnail (placeholder), large circular capture button, switch camera button
- **Capture logic:** snapshot the video frame to an offscreen canvas, convert to JPEG Blob, pass to classification flow and navigate back to home with the image selected

The home screen's camera button should navigate to `/camera`. When the user captures a photo and returns, the classification flow should be in the "selected" state with the captured image.

Video tracks must be stopped when the component unmounts (useEffect cleanup).

## Acceptance criteria

- [x] Camera button on home screen navigates to `/camera`
- [x] Camera screen shows live video feed from device camera (rear by default)
- [x] Viewfinder shows rule-of-thirds grid overlay and center focus brackets
- [x] Instruction text appears in a semi-transparent backdrop-blur pill
- [x] Close button navigates back to home without capturing
- [x] Capture button takes a snapshot and navigates to home with the image in preview state
- [x] Switch camera button toggles between front and rear camera
- [x] Flash toggle button is present (functional toggle of torch mode where supported)
- [x] Camera screen is full-screen with no TopAppBar or BottomNavBar visible
- [x] Video stream stops when leaving the camera screen (no dangling tracks)
- [x] Captured image flows through the same classification pipeline as uploaded images
- [x] `bun run lint` and `bun run check-types` pass

## Blocked by

- Issue 002: Image Upload -> Preview -> Mock Classification
