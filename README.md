# Nuts Across the Desert

A Vite + React 18 + TypeScript implementation of the "nuts across the desert"
problem.

## How to run

```bash
# 1) Install dependencies
npm install

# 2) Run tests (optional but recommended)
npm test

# 3) Start local development server
npm run dev
```

The app will be available at [http://localhost:5173](http://localhost:5173).

Useful additional commands:

```bash
npm run build     # production build
npm run typecheck # tsc --noEmit
```

## Where answers are located

The written answers are visible inside the running app (`npm run dev`) in dedicated tabs:

- `Code I’m proud of` tab -> content from `src/content/presentation.md`
- `Q3 Answer` tab -> content from `src/content/fullstack-process-answer.md`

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