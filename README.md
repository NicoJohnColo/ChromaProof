# ChromaProof

> Test website colors on a live UI, catch contrast issues in perceptual OKLCH, simulate color-vision deficiency, and export accessible Light & Dark themes — **100% client-side with zero backend or signup.**

---

## Why ChromaProof?

Flat five-swatch palette generators don't show how colors behave on real buttons, form inputs, navigation bars, status badges, or Dark Mode. ChromaProof combines four separate tools into one fast browser studio:

1. **Interactive 4-Screen Website Preview** — Test your palette across **Landing**, **Dashboard**, **Login**, and **Pricing** screens inside movable, zoomable browser frames (`Light`, `Dark`, and synced `Split` views, plus `Desktop` and `390px Mobile` widths).
2. **Perceptual OKLCH Editor & Generators** — Edit in `OKLCH` or `HEX` with live gradient sliders, a **Safe-Zone `AA`/`AAA` lightness bar**, `sRGB`/`Display P3` gamut checks, **1-Color Brand Generator**, **Derive Dark from Light**, and **Canvas2D Image Swatch Extraction** (with 1-click theme mapping).
3. **Real-Time Contrast & CVD Auditing** — Check WCAG 2.1 ratios, APCA `Lc` scores, and `12%` alpha-tinted status badges; toggle inline **X-Ray** contrast pins directly on the preview; simulate **Deuteranopia / Protanopia / Tritanopia** with automatic OKLab `ΔE < 10` badge collision warnings; and fix failing pairs with gamut-aware **Smart Fix** (preserving Hue).
4. **Two-Way Import, Export & Sharing** — Export **Tailwind v4 `@theme`**, **CSS Variables**, **`light-dark()`**, **`shadcn/ui`**, or **JSON** (in `OKLCH` or `HEX`), paste existing CSS to audit & auto-repair with a **Before → After diff**, save multiple custom themes locally, or share a live `#theme=` URL.

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20` (tested on `v22`)
- **npm** `>= 10`

### Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/NicoJohnColo/ChromaProof.git
cd ChromaProof

# 2. Install dependencies
npm install

# 3. Start the Vite dev server
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

To preview a production build locally:

```bash
npm run build
npm run preview
```

---

## How to Use ChromaProof

### 1. Enter the Studio
- Click **Try as Guest** on the landing page to open the studio with the default theme, **Try broken theme demo** to test fixing intentional contrast failures (`Pastel Startup`), or paste your **Brand HEX** directly on the hero bar to launch with a generated Light & Dark palette.
- Opening a shared `#theme=...` link skips the landing page and loads the shared palette straight into the studio.
- Click the **ChromaProof** logo in the studio header anytime to return to the overview page.

### 2. Build or Edit a Palette (Left Token Rail)
- **Presets & Saved Themes:** Switch between starter presets (`Gallery Neutral + Indigo`, `Pastel Startup (Needs Fix)`, `Warm Paper + Emerald`) or save and manage your own custom themes in `localStorage`.
- **1-Color & Image Generators:** Use **From brand** at the bottom of the rail to build a full accessible palette from one HEX, **From image** (`Upload` or `Ctrl+V`) to sample swatches and build a theme, or the wand button next to `Light / Dark` to **Derive Dark from Light**.
- **Click-to-Edit on the Website:** Click any swatch in the rail—or click directly on any heading, card, button, border, input, or badge inside the mini-website—to open the floating OKLCH popover.
- **Safe-Zone Feedback:** Watch the live pair contrast readout inside the popover and use the green **Safe-Zone bar** under the Lightness slider (or click **Fix**) to hit `AA` / `AAA` without changing Hue.

### 3. Navigate the Preview Canvas
- **Move & Pan:** Drag any browser window's top title bar (`acme.app/...`) to reposition that screen, or drag the dotted canvas / hold `Space + Drag` / scroll over the background to pan.
- **Zoom & Viewports:** Zoom placed screens (`40%`–`160%`) without moving studio navbars or sidebars. Toggle **Desktop / Mobile (`390px`)**, **Light / Dark / Split** (with synced scrolling), or hold **Compare** (`C`) to blink against your previous palette.

### 4. Audit, Repair & Export
- Click the top-bar score pill (`16/16` or issue count) to open the **Contrast Audit** drawer, toggle **X-Ray** pins, fix individual pairs, or run **Smart Fix All** across both Light and Dark modes.
- Click **Export** (`E`) to copy or download tokens, copy a `#theme=` share URL, or switch to **Import CSS** to paste existing `:root` / `.dark` / Tailwind / `shadcn/ui` CSS and auto-repair failing contrast.

---

## Keyboard & Canvas Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `1` – `4` | Switch preview screen (`Landing`, `Dashboard`, `Login`, `Pricing`) |
| `D` | Toggle Light / Dark preview mode |
| `S` | Toggle Split view |
| `M` | Toggle Desktop / Mobile (`390px`) viewport |
| `X` | Toggle inline X-Ray contrast pins |
| `C` | Hold to compare with previous / imported baseline theme |
| `E` | Open Import / Export modal |
| `?` | Toggle keyboard shortcuts cheat sheet |
| `Space + Drag` | Pan the canvas from anywhere |
| `+` / `-` / `0` (or `⌘/Ctrl` + `+`/`-`/`0`) | Zoom screens in/out or reset zoom & position |
| `⌘Z` / `⌘⇧Z` (`Ctrl+Z` / `Ctrl+Shift+Z`) | Undo / Redo (1 slider drag = 1 undo step) |

---

## Architecture

ChromaProof runs **100% client-side** (state persists in `localStorage` and `#theme=` URL hashes) using a strict unidirectional **Feature-Based Architecture** (`src/app` → `src/features` → `src/shared`) enforced in [eslint.config.js](./eslint.config.js):

```text
src/
├── app/                        # Root router & studio shell (App, StudioShell)
├── features/                   # Decoupled vertical slices (barrel exports via index.ts)
│   ├── landing/                # Guest front door, How it works, Developers info & teaser
│   ├── color-editor/           # TokenRail, PresetMenu, BrandGeneratorTrigger, OklchSliders
│   ├── live-preview/           # Pan/zoom canvas, BrowserFrame, Landing/Dashboard/Login/Pricing
│   ├── contrast-audit/         # AuditScorePill, AuditDrawer, Smart Fix actions
│   ├── cvd-simulator/          # CvdMenu (Protanopia/Deuteranopia/Tritanopia + ΔE checks)
│   ├── image-extract/          # Canvas2D swatch extractor & 1-click theme mapping
│   └── theme-export/           # Tailwind v4, CSS, light-dark(), shadcn/ui, JSON & Import CSS
└── shared/
    ├── color/                  # Pure OKLCH, WCAG, APCA, CVD & Smart Fix math (zero React)
    ├── theme/                  # Token schema, Zustand store, audit, derivation & presets
    └── ui/                     # Gallery Neutral (--cp-*) primitives & ChromaLogo
```

### CSS Variable Isolation
- **Studio Chrome (`--cp-*`):** Defined in [src/index.css](./src/index.css) using a pure Gallery Neutral + Indigo palette so surrounding panels never bias color perception.
- **Preview Sandbox (`--pv-*`):** Injected strictly as inline custom properties on each isolated preview viewport so test palettes never bleed into or break studio controls.

---

## Tech Stack

- **UI & Bundling:** React 19, TypeScript 6, Vite 8, Tailwind CSS v4, Lucide icons
- **Color & Accessibility Math:** `culori` (OKLCH, OKLab, gamut clamping, WCAG, Machado CVD) + `apca-w3`
- **State & Testing:** Zustand (`localStorage` + undo/redo batching), Vitest, ESLint flat config

---

## Scripts

```bash
npm run dev         # Start local development server
npm run test        # Run Vitest unit tests
npm run test:watch  # Run Vitest in watch mode
npm run lint        # Run ESLint + architectural boundary checks
npm run typecheck   # Run TypeScript strict typecheck
npm run build       # Typecheck & create production bundle in dist/
npm run preview     # Preview production bundle locally
```
