# Nuts Across the Desert

A Vite + React 18 + TypeScript implementation of the "nuts across the desert"
problem.

**Live demo:** run locally with `npm run dev`

---

## Quick start

```bash
npm install
npm test          # 44 tests, all green
npm run dev       # Vite dev server at http://localhost:5173
npm run build     # production build
npm run typecheck # tsc --noEmit
```

---

## Project structure

```
src/
  lib/
    transport.ts       — core algorithm: transport(dist, pile, burn, cap)
    transport.test.ts  — 21 tests (validation, single-load, multi-relay, invariants)
    batch.ts           — parseLine, runBatch, formatBatch
    batch.test.ts      — 23 tests (parsing, batch processing, formatting)
  components/
    Calculator.tsx     — live single-run form (four number inputs, instant result)
    BatchProcessor.tsx — multi-line textarea with side-by-side output + copy button
  App.tsx              — tabbed layout switching between the two modes
  main.tsx             — React entry point
  app.css              — design tokens + component styles (light mode, teal accent)
index.html
vite.config.ts
tsconfig.json
package.json
```