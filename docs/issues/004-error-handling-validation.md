# Issue 004: Error Handling + Input Validation

**Status:** done
**Type:** AFK
**Priority:** P1

## Parent

[PRD: FruitCheck AI - Mobile UI Implementation](../PRD-fruitcheck-ai-ui.md)

## What to build

Harden the classification flow and camera capture with proper error handling, input validation, and recovery paths. Currently (after Issues 002-003) the happy path works but failures are not surfaced to the user.

This slice adds:
- **File validation feedback:** When the user selects or drops a file that is not JPG/PNG/WEBP or exceeds 10MB, show an inline error message on the upload card instead of silently failing
- **Classification error state:** When the API call fails (network error, server error, timeout), transition to the "error" app state and show an error message with "Thu lai" (retry) and "Kiem tra anh moi" (reset) buttons
- **API route validation response:** The `/api/classify` route should return structured error responses (400 for invalid file, 500 for server error) that the service layer parses into user-friendly messages
- **Camera permission denied:** When `getUserMedia` fails due to denied permission, show a message explaining why camera access is needed and a button to re-request or go back to upload
- **Camera not available:** On devices/browsers without camera support, the camera button on the home screen should either be disabled or show a toast explaining the limitation

## Acceptance criteria

- [x] Selecting a non-image file shows an inline validation error on the upload card
- [x] Selecting a file larger than 10MB shows a size limit error
- [x] Dropping an invalid file onto the upload card shows an appropriate error
- [x] When the classification API returns an error, the UI shows an error state with the error message
- [x] "Thu lai" button in error state retries the classification with the same image
- [x] "Kiem tra anh moi" button in error state resets to idle
- [x] Camera permission denied shows a clear message and a way to go back to upload
- [x] Camera not supported on current device/browser shows an appropriate message
- [x] Error messages use the design system's danger/error color tokens
- [x] `bun run lint` and `bun run check-types` pass

## Blocked by

- Issue 002: Image Upload -> Preview -> Mock Classification
- Issue 003: Camera Capture Flow
