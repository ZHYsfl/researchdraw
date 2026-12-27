# ResearchDraw

**Publication-grade academic diagramming with the speed and simplicity of Excalidraw.**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE) [![Built on Excalidraw](https://img.shields.io/badge/built%20on-Excalidraw-2a5b8b.svg)](https://github.com/excalidraw/excalidraw)

ResearchDraw is an open-source fork of [Excalidraw](https://github.com/excalidraw/excalidraw) tailored for researchers, engineers, and technical authors. It preserves 100% of Excalidraw's lightweight interaction model, keyboard shortcuts, local `.excalidraw` save/import, SVG/PNG export, libraries, and dark mode — while replacing hand-drawn sketchiness out of the box with crisp, top-venue (NeurIPS / ICML / CVPR / OSDI / SOSP) academic vector aesthetics and native offline LaTeX formula rendering.

<p align="center">
  <img alt="ResearchDraw publication-grade academic diagram exported as pure SVG" src=".github/assets/researchdraw-preview.png" width="100%">
</p>

---

## Why ResearchDraw?

- **Excalidraw's UX, not Figma's overhead**: Keep instant arrow binding, keyboard flowcharts (`Ctrl/Cmd + Arrow`), double-click labels, undo/redo, frames, and local-first speed.
- **Publication-grade by default**: Draw a box, label, or arrow and it immediately looks camera-ready — no manual roughness resets, font hunting, or stroke tweaking.
- **Pure-vector exports for papers**: Export standalone `.svg` with subsetted embedded fonts, round line joins, and **inlined native vector LaTeX paths** (ready for Illustrator, Inkscape, Keynote, PowerPoint, or `svg2pdf` → Overleaf/LaTeX), plus crisp 2× high-DPI `.png`.
- **100% `.excalidraw` compatible**: Save and reopen `.excalidraw` scenes losslessly — including legacy vanilla Excalidraw files.

---

## Key Features

### 1. Crisp Academic Vector Engine

- Zero-roughness (`roughness = 0`) single-pass continuous vector paths (`continuousPath` opt-in in `@excalidraw/sloppy`, preserving upstream roughjs 4.6.4 parity by default).
- Mathematically circular cubic Bézier rounded corners (`DEFAULT_ADAPTIVE_RADIUS = 10`) and seamless dashed/dotted borders around corners.
- Sleek filled-triangle arrowheads (`11px / 22°`), calibrated stroke widths (`1 / 1.75 / 3 / 6`), and `stroke-linejoin="round"` in SVG exports.

### 2. Offline Academic Typography + Bold / SemiBold / Italic

- Bundled offline `.woff2` subsets (Latin, Latin-Ext, Greek, Extra — including `✓`, `✗`, `→`, Greek letters, and math operators):
  - **Inter** (default, Regular / SemiBold / Bold + Italic)
  - **Source Serif 4** (Regular / Bold + Italic)
  - **JetBrains Mono** (Regular / Bold + Italic)
- Toggle **Bold** (`Ctrl/Cmd + B`), **SemiBold**, and **Italic** (`Ctrl/Cmd + I`) from the properties panel or directly inside the text editor.
- Container labels automatically inherit their container's accent stroke color.
- SVG exports embed only the subsetted font weights/styles actually used in the figure.

### 3. Curated Academic Palette & One-Click Semantic Presets

- Calibrated low-saturation paper palette: **Slate**, **Academic Blue**, **Forest Green**, **Royal Purple**, **Muted Crimson**, **Warm Ochre**, and **Clean White**.
- Seven one-click **Academic theme** chips at the top of the properties panel simultaneously style a shape's stroke, solid fill, and bound label color.

### 4. Offline Pure-Vector LaTeX Formulas

<p align="center">
  <img alt="ResearchDraw offline LaTeX formula editor with live preview" src=".github/assets/researchdraw-latex.png" width="85%">
</p>

- **Formula Editor (`Σ` toolbar button or `Ctrl/Cmd + Shift + M`)**: Powered by a locally bundled, lazy-loaded MathJax 3 `tex-svg-full` engine (zero CDN dependency, zero initial load overhead) with live SVG preview, academic snippet chips (`Loss`, `Attention`, `KL Div`, `Gradient`, `Sum`, `Argmin`, `Matrix`, `Aligned`), color swatches, size presets (`S / M / L / XL`), and Display/Inline mode.
- **Direct `$...$` / `$$...$$` in Text tool**: Type standalone `$D_{\mathrm{KL}}(q_\phi \| p_\theta) \le \varepsilon$` or `$$...$$` with the normal Text tool (`T`) and exit editing to seamlessly convert it into an editable vector formula (normal currency text like `$5 and $10` is left untouched).
- **Double-click to edit & quick recolor**: Double-click any formula on the canvas to reopen the editor with its original TeX source; recolor directly from the properties panel; automatic dark mode inversion.
- **Native vector SVG export**: Exported `.svg` files inline MathJax `<path>` glyphs directly with element-scoped IDs (no nested `data:image/svg+xml` wrappers), ensuring sharp rendering across Overleaf, Illustrator, Inkscape, and Keynote.

### 5. Preloaded Academic Kit Library & Sample Paper Figure

- **15 drag-and-drop Academic Kit components** preloaded in the right sidebar: Database Cylinder, Dimension Span Arrow, semantic Goal Nodes, Code Diff Pill, Rubric Card, Paper Section Card, Dashed Subsystem Box, Commit Node, Grouping Bracket, Verification Checklist, Legend Bar, and Transformer Module.
- **One-click Sample Paper Figure**: Open the main menu → **Load sample paper figure** to inspect a complete 3-panel research architecture figure.

---

## Quick Start

### Prerequisites

- Node.js `>= 22.13.0`
- `pnpm` `>= 11.0.0`

### Install & Run

```bash
git clone https://github.com/ZHYsfl/researchdraw.git
cd researchdraw
pnpm install
pnpm build
```

### One-Command Global Launcher (`researchdraw`)

Symlink the included launcher script into a directory on your `PATH` (for example `~/.local/bin`):

```bash
chmod +x ./scripts/researchdraw-cli.mjs
ln -sf "$(pwd)/scripts/researchdraw-cli.mjs" ~/.local/bin/researchdraw
```

Then run `researchdraw` from anywhere:

```bash
researchdraw              # Serve production build at http://localhost:3173/
researchdraw -o           # Serve and open in default browser
researchdraw -p 8080      # Use a custom port (or set RESEARCHDRAW_PORT)
researchdraw --build      # Rebuild production bundle before serving
researchdraw --dev        # Start Vite dev server with hot reload
researchdraw --help       # Show all options
```

---

## Useful Shortcuts

| Action                                   | Shortcut               |
| ---------------------------------------- | ---------------------- |
| Insert / Edit LaTeX formula              | `Ctrl/Cmd + Shift + M` |
| Toggle Bold text                         | `Ctrl/Cmd + B`         |
| Toggle Italic text                       | `Ctrl/Cmd + I`         |
| Text tool (supports `$...$` / `$$...$$`) | `T` or `8`             |
| Export SVG / PNG                         | `Ctrl/Cmd + Shift + E` |
| Save `.excalidraw`                       | `Ctrl/Cmd + S`         |
| Open `.excalidraw`                       | `Ctrl/Cmd + O`         |
| Toggle Dark Mode                         | `Alt + Shift + D`      |
| Command Palette                          | `Ctrl/Cmd + /`         |

---

## Development

```bash
pnpm start                # Start Vite dev server
pnpm build                # Build production & PWA bundle (excalidraw-app/build)
pnpm test:typecheck       # Run TypeScript type checking across all packages
pnpm exec vitest run packages/excalidraw/tests/researchdraw.test.tsx
```

---

## License & Attribution

ResearchDraw is released under the **MIT License** — see [LICENSE](./LICENSE) for the full text.

### Upstream & Third-Party Credits

- **[Excalidraw](https://github.com/excalidraw/excalidraw)** — Copyright (c) 2020 Excalidraw, licensed under the [MIT License](https://github.com/excalidraw/excalidraw/blob/master/LICENSE). ResearchDraw is a derivative project built directly on Excalidraw's architecture, canvas engine, and UI.
- **[MathJax](https://github.com/mathjax/MathJax)** (`public/mathjax/tex-svg-full.js`) — Licensed under the [Apache License 2.0](https://github.com/mathjax/MathJax/blob/master/LICENSE).
- **[Inter](https://github.com/rsms/inter)**, **[Source Serif 4](https://github.com/adobe-fonts/source-serif)**, and **[JetBrains Mono](https://github.com/JetBrains/JetBrainsMono)** (via [@fontsource](https://fontsource.org/)) — Licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/).
