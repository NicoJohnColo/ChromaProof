# ChromaProof

> Test website colors on a live UI, catch contrast issues in OKLCH, simulate color-vision deficiency, and export accessible Light & Dark themes — 100% client-side with zero backend.

## Tech Stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4**
- **OKLCH & Accessibility Engine:** `culori` + `apca-w3`
- **State:** `zustand` (with Undo/Redo, `localStorage`, and URL hash sharing)
- **Testing & Lint Boundaries:** `vitest` + ESLint flat config enforcing unidirectional feature slices

## Architecture

ChromaProof follows a strict **Feature-Based Architecture** (`src/app` → `src/features` → `src/shared`):

- `src/app/` — Studio layout shell (`StudioShell`, `App`)
- `src/features/` — Decoupled feature slices (`color-editor`, `live-preview`, `contrast-audit`, `cvd-simulator`, `image-extract`, `theme-export`), each exposing only its `index.ts` barrel
- `src/shared/` — Pure OKLCH/WCAG/APCA/CVD engine (`color`), token store & presets (`theme`), and neutral studio primitives (`ui`)

## Scripts

```bash
npm install
npm run dev        # Start local Vite dev server
npm run test       # Run Vitest unit tests
npm run lint       # Run ESLint + architectural boundary checks
npm run typecheck  # Run TypeScript strict typecheck
npm run build      # Typecheck & create production bundle
```
