# Schema.org Type Graph

> Interactive D3.js force graph visualization of the Schema.org type hierarchy.

<p align="center">
  <img src="https://img.shields.io/badge/Schema.org-827%20Types-e94560" alt="Types">
  <img src="https://img.shields.io/badge/D3.js-v7-0fbf8f" alt="D3.js">
  <img src="https://img.shields.io/badge/React-18-7b68ee" alt="React">
  <img src="https://img.shields.io/badge/i18n-日本語%20%2F%20EN-e9a025" alt="i18n">
</p>

## Features

- **Interactive Force Graph** — D3.js-powered node visualization with drag, zoom, and focus navigation
- **Full Schema.org Vocabulary** — Load all 800+ types from the official JSON-LD at runtime
- **Type Property Explorer** — View own, inherited, and expected-type properties for each type
- **Expected Type Edges** — Visualize property→type relationships (e.g. `author → Person`)
- **JSON-LD Sample Generator** — Auto-generate JSON-LD markup samples for any type
- **Japanese / English Toggle** — Curated Japanese translations for common types
- **Full-Text Search** — Search types by name, description, or Japanese translation

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build & Deploy

```bash
npm run build     # Build static site to dist/
```

### GitHub Pages

This project includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that automatically deploys to GitHub Pages on push to `main`.

1. Go to your repo Settings → Pages
2. Set Source to "GitHub Actions"
3. Push to `main` — deployment runs automatically

## How It Works

### Data Sources

1. **Curated Subset** (default) — ~50 key types with hand-written Japanese translations. Loads instantly.
2. **Full Vocabulary** (on-demand) — Fetches `schemaorg-current-https.jsonld` from schema.org at runtime. Parses the RDF-style JSON-LD into the internal graph format. Japanese translations from the curated set are preserved as overlay.

### Graph Visualization

- **Focus node** — Large central node with glow effect
- **Ancestor chain** — Full inheritance path to `Thing`
- **Children + grandchildren** — Direct subtypes expanded
- **Siblings** — Same-level types from the parent
- **Expected type edges** — Dashed lines showing property→type references (toggle)
- **Property count badge** — Number on each node showing own property count

### Interaction

| Action | Effect |
|--------|--------|
| Click | Show type details in right panel |
| Double-click | Change focus to clicked type |
| Drag | Move nodes |
| Scroll | Zoom in/out |
| Search | Filter types by name/description |

## Project Structure

```
src/
├── main.jsx           # Entry point
├── App.jsx            # Main component (graph + panel UI)
├── schema-data.js     # Curated data with Japanese translations
├── schema-fetcher.js  # Runtime schema.org JSON-LD parser
└── graph-utils.js     # Graph algorithms & utilities
```

## Tech Stack

- [Vite](https://vitejs.dev/) — Build tool
- [React 18](https://react.dev/) — UI framework
- [D3.js v7](https://d3js.org/) — Force simulation & SVG rendering

## License

MIT

## Credits

Inspired by [print_o](https://github.com/koriym/print_o) — PHP object graph visualizer.
Data from [Schema.org](https://schema.org/) — open community vocabulary for structured data.
