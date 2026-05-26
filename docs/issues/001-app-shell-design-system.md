# Issue 001: App Shell + Design System Foundation

**Status:** done
**Type:** AFK
**Priority:** P0

## Parent

[PRD: FruitCheck AI - Mobile UI Implementation](../PRD-fruitcheck-ai-ui.md)

## What to build

Set up the visual and structural foundation for the FruitCheck AI mobile web app. This means installing Tailwind CSS v4 into `apps/web`, configuring all design tokens from the design system (colors, typography scale, spacing, border-radius), switching the font from Geist to Inter, and building the app shell layout constrained to 640px max-width centered on screen.

Two shared navigation components round out this slice: a TopAppBar (logo text + icon buttons for menu and account) and a BottomNavBar (Home/History/Settings tabs with active state highlight). The home page should render the branded shell with placeholder content so the foundation is visually verifiable.

Material Symbols Outlined icons should be loaded as a web font for use across all components.

The state machine, service layer, and classification API mentioned in the PRD are NOT part of this slice.

## Acceptance criteria

- [x] Tailwind CSS v4 is installed and working in `apps/web` (verified by a `bun run build` success)
- [x] All design tokens from DESIGN.md (colors, typography, spacing, border-radius) are configured as Tailwind theme values
- [x] Inter font is loaded via `next/font/google` and applied as the default font family
- [x] Material Symbols Outlined icon font is available globally
- [x] Root layout sets `lang="vi"`, appropriate metadata (title: "FruitCheck AI"), and mobile viewport
- [x] App container is constrained to 640px max-width, centered, with shadow to simulate mobile frame on desktop
- [x] TopAppBar renders "FruitCheck AI" title with menu and account icon buttons, sticky at top
- [x] BottomNavBar removed per updated UI direction
- [x] Home page renders inside the shell with placeholder content (can be static text)
- [x] Old template files (`page.module.css`, Turborepo default page content) are removed
- [x] `bun run lint` and `bun run check-types` pass

## Blocked by

None - can start immediately
