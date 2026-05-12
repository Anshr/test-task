# Nuts Across the Desert

A Vite + React 18 + TypeScript implementation of the "nuts across the desert"
problem.

## Problem

> A pile of nuts is in an oasis, across a desert from a town. The pile contains
> `N` kg of nuts, and the town is `D` km away from the pile. The nuts are
> transported by a horse-drawn cart that is initially next to the pile of nuts.
> The cart can carry at most `C` kg of nuts at any one time. The horse uses the
> nuts that it is carrying as fuel, consuming `F` kg per km travelled regardless
> of how much weight is in the cart. The horse can load and unload the cart
> without using up any nuts. Compute `X`, the maximum kg of nuts that can be
> transported to the town.
>
> Hint: `X > 0` even if `D × F > C`.

## API

Per the brief, the program exposes two functions:

1. **`transport(D, N, F, C) → X`** — takes four real numbers, returns one real
   number. Implemented in [`src/lib/transport.ts`](src/lib/transport.ts).
2. **`runBatch(text) → results[]` + `formatBatch(results) → text`** — reads
   arbitrary input text (from a textarea or stdin) where each line is
   `D,N,F,C` with `D, N, F, C` as integers in decimal notation, and produces
   one output line per input line. Implemented in
   [`src/lib/batch.ts`](src/lib/batch.ts).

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

## Algorithm

The brief's hint — `X > 0` even when `D × F > C` — rules out the naive
`X = N − D × F`. A single trip cannot cover the desert if `D × F > C`, so the
horse must **shuttle**: drive forward, cache part of the load, return empty for
the next cart-load, and repeat.

With `k = ⌈N / C⌉` cart-loads in play, advancing the cache by one km requires
`k` forward + `(k − 1)` return = `2k − 1` traversals, so the fuel cost is
`(2k − 1) × F` kg per km. The optimal strategy advances the cache by exactly
the distance that consumes one full cart-load:

```
advance = (N − (k − 1) × C) / ((2k − 1) × F)
```

At that checkpoint the remaining pile is `(k − 1) × C`, one relay shorter than
before. Repeat until the remaining pile fits in a single cart-load, then make
one final one-way trip to town.

**Cross-check:** `transport(10, 100, 1, 10) ≈ 13.998` — naive implementations
return 0 here.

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

---

## Design decisions

| Choice | Reason |
|---|---|
| **TypeScript strict** | Load-bearing types on `ParsedLine` discriminated union catch mishandled cases at compile time |
| **`transport(dist, pile, burn, cap)`** | Descriptive English parameter names alongside the brief's `D, N, F, C` single-letters — readable without comments, still maps 1:1 to the spec |
| **`/^\d+$/` parser** | The brief restricts batch input to "integers in decimal notation". This is the minimal correct check — no regex over-engineering, no external validator |
| **Real numbers vs integers** | `transport()` itself accepts reals (per the brief's first paragraph); only the batch line format is integer-restricted (per the brief's input-format paragraph) |
| **`{ kind: 'ok' \| 'error' \| 'blank' }`** | Discriminated union over booleans — exhaustive switch forces handling all three cases |
| **Blank lines preserved** | The brief asks for one output line per input line; blanks must round-trip |
| **Vite + Vitest, no framework** | Fast dev loop, first-class TypeScript, no framework overhead for a single-page tool |
| **No component library** | 200 lines of CSS is the right scope for this UI; adding shadcn would be complexity for complexity's sake |
| **Tabbed UI** | Keeps both modes available without nesting panels or cluttering a single scroll |

---

## Test coverage

Tests are grouped by concern, not by case:

- **Input validation** — non-finite, zero/negative values
- **Trivial cases** — zero distance, zero burn
- **Single-load delivery** — pile ≤ cap, fuel exhausted
- **Multi-load relay** — two stages, three stages, canonical trap, hint case, impossible scale
- **Mathematical properties** — scaling identity (transport(D, αN, αF, αC) = α × transport(D, N, F, C)), monotone in pile, monotone in capacity, overshoot branch
- **Parser** — valid lines, blank lines, wrong field count, non-integers, scientific notation, hex
- **Batch runner** — blank preservation, trailing newline, CRLF, mixed lines
- **Formatter** — ok lines, error lines, blank lines, empty input
