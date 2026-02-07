# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Start Vite dev server (http://localhost:5173)
- `npm run build` — Build static site to `dist/`
- `npm run preview` — Preview production build locally

No test framework is configured. No linter is configured.

## Architecture

Single-page React 18 app using D3.js v7 for force-directed graph visualization of the Schema.org type hierarchy. Built with Vite. All source is in `src/` (4 files + entry point).

### Data Flow

Two data sources feed the same internal format `{ TypeName: { parent, desc, ja, own: [{ n, r, ja }] } }`:

1. **Curated subset** (`schema-data.js`) — ~50 hand-picked types with Japanese translations, loaded synchronously as default state.
2. **Full vocabulary** (`schema-fetcher.js`) — Fetches `schemaorg-current-https.jsonld` from schema.org on demand, parses RDF-style JSON-LD into the internal format, overlays Japanese translations from the curated set.

### Module Responsibilities

- **`App.jsx`** — Single monolithic component. Manages all state (focus node, selected node, search, language, data source). Contains the entire D3 force simulation setup in a `useEffect`, and all UI (top bar, search, right panel with property explorer, JSON-LD sample generator). Inline styles throughout, no CSS files.
- **`graph-utils.js`** — Pure functions for graph traversal (`getDepth`, `getChain`, `getChildren`, `buildGraph`), color assignment by depth, JSON-LD sample generation (`genJsonLd`), and stats computation.
- **`schema-data.js`** — Exports `CURATED` (type definitions) and `PRIMITIVES` (set of non-type names like "Text", "URL" used for filtering).
- **`schema-fetcher.js`** — `fetchSchemaOrg(curatedOverlay)` fetches and parses the JSON-LD. Handles RDF class/property separation, single-inheritance simplification, superseded/attic filtering.

### Key Patterns

- The graph shows a **subgraph centered on the focus node**: ancestor chain to Thing, children, grandchildren, and siblings. Controlled by `buildGraph()`.
- Node color is determined by **hierarchy depth** mod a palette of 8 colors (`col()` in `graph-utils.js`).
- D3 manages SVG directly via refs — the `useEffect` in `App.jsx` clears and rebuilds the entire SVG on every relevant state change.
- i18n is a simple `lang` state toggle ("ja"/"en") with inline conditionals, not a framework.

## Deployment

GitHub Actions workflow (`.github/workflows/deploy.yml`) auto-deploys to GitHub Pages on push to `main`. Uses `actions/upload-pages-artifact` + `actions/deploy-pages`.
