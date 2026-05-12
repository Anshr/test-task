import { describe, expect, it } from 'vitest';
import { transport } from './transport';

// ─── Input validation ────────────────────────────────────────────────────────

describe('transport — input validation', () => {
  it('returns 0 for non-finite inputs', () => {
    expect(transport(NaN, 100, 1, 10)).toBe(0);
    expect(transport(10, Infinity, 1, 10)).toBe(0);
    expect(transport(10, 100, NaN, 10)).toBe(0);
    expect(transport(10, 100, 1, Infinity)).toBe(0);
  });

  it('returns 0 when pile ≤ 0', () => {
    expect(transport(10, 0, 1, 10)).toBe(0);
    expect(transport(10, -5, 1, 10)).toBe(0);
  });

  it('returns 0 when capacity ≤ 0', () => {
    expect(transport(10, 100, 1, 0)).toBe(0);
    expect(transport(10, 100, 1, -1)).toBe(0);
  });

  it('returns 0 when distance is negative', () => {
    expect(transport(-1, 100, 1, 10)).toBe(0);
  });

  it('returns 0 when burn rate is negative', () => {
    expect(transport(10, 100, -1, 10)).toBe(0);
  });
});

// ─── Trivial cases ────────────────────────────────────────────────────────────

describe('transport — trivial cases', () => {
  it('zero distance: entire pile arrives', () => {
    expect(transport(0, 100, 1, 10)).toBe(100);
    expect(transport(0, 3000, 5, 500)).toBe(3000);
  });

  it('zero burn rate: entire pile arrives regardless of distance', () => {
    expect(transport(1000, 100, 0, 10)).toBe(100);
    expect(transport(500, 3000, 0, 1000)).toBe(3000);
  });
});

// ─── Single-load deliveries (pile ≤ cap) ─────────────────────────────────────

describe('transport — single-load delivery', () => {
  it('pile smaller than cap: delivers pile minus direct fuel cost', () => {
    // 500 kg pile, 1000 km cap, 1 kg/km burn, 100 km  → 500 − 100 = 400
    expect(transport(100, 500, 1, 1000)).toBe(400);
  });

  it('returns 0 when fuel cost exceeds pile on a single trip', () => {
    // 500 kg pile, 1 kg/km, 1000 km → would burn 1000 kg, pile only 500
    expect(transport(1000, 500, 1, 1000)).toBe(0);
  });

  it('pile exactly equals cap: standard single trip', () => {
    // 10 kg pile = 10 kg cap, 5 km, 1 kg/km → 10 − 5 = 5
    expect(transport(5, 10, 1, 10)).toBe(5);
  });

  it('returns 0 when a single trip burns everything', () => {
    expect(transport(10, 10, 1, 10)).toBe(0);
  });
});

// ─── Multi-load relay ─────────────────────────────────────────────────────────

describe('transport — multi-load relay', () => {
  it('two relay stages then final dash: D=1000 N=3000 F=1 C=1000', () => {
    // Stage 1: k=3, fuelPerKm=5, advance=200  → 3000 kg moves 200 km
    // Stage 2: k=2, fuelPerKm=3, advance=1000/3 → 2000 kg → 1000 kg
    // Final: 1000 − (1000 − 200 − 1000/3) × 1 = 1600/3
    expect(transport(1000, 3000, 1, 1000)).toBeCloseTo(1600 / 3, 10);
  });

  it('hint case — D·F > C yet delivery is positive: D=1500 N=3000 F=1 C=1000', () => {
    // Same relay stages, longer final dash
    // Final: 1000 − (1500 − 200 − 1000/3) = 100/3
    expect(transport(1500, 3000, 1, 1000)).toBeCloseTo(100 / 3, 10);
  });

  it('three relay stages: D=1000 N=4000 F=1 C=1000', () => {
    // k=4→3→2→1 advances: 1000/7, 200, 1000/3
    // remaining after all stages = 1000 − 1000/7 − 200 − 1000/3 = 6800/21
    // delivered = 1000 − 6800/21 = 14200/21
    expect(transport(1000, 4000, 1, 1000)).toBeCloseTo(14200 / 21, 10);
  });

  it('canonical trap: D=10 N=100 F=1 C=10 (10 loads, result ≈ 13.998)', () => {
    const x = transport(10, 100, 1, 10);
    expect(x).toBeGreaterThan(13);
    expect(x).toBeLessThan(15);
  });

  it('D·F > C — large pile still delivers something positive', () => {
    expect(transport(20, 200, 1, 10)).toBeGreaterThan(0);
  });

  it('returns 0 when pile cannot survive the journey at any relay count', () => {
    expect(transport(100, 1000, 1, 10)).toBe(0);
  });
});

// ─── Mathematical properties ──────────────────────────────────────────────────

describe('transport — mathematical properties', () => {
  it('scaling identity: transport(D, αN, αF, αC) = α × transport(D, N, F, C)', () => {
    const base = transport(10, 100, 1, 10);
    expect(transport(10, 300, 3, 30)).toBeCloseTo(3 * base, 9);
    expect(transport(10, 200, 2, 20)).toBeCloseTo(2 * base, 9);
  });

  it('monotone in pile: more nuts cannot deliver less', () => {
    const delivered = [50, 100, 200, 500, 1000].map(n => transport(10, n, 1, 10));
    for (let i = 1; i < delivered.length; i++) {
      expect(delivered[i]).toBeGreaterThanOrEqual(delivered[i - 1]!);
    }
  });

  it('monotone in capacity: larger cart cannot deliver less', () => {
    const delivered = [5, 10, 20, 50].map(cap => transport(10, 100, 1, cap));
    for (let i = 1; i < delivered.length; i++) {
      expect(delivered[i]).toBeGreaterThanOrEqual(delivered[i - 1]!);
    }
  });

  it('overshoot branch: tiny D fires the town-within-segment path', () => {
    // k=10, fuelPerKm=19, first advance = 10/19 ≈ 0.526
    // D=0.3 < first advance → overshoot fires: 100 − 19×0.3 = 94.3
    expect(transport(0.3, 100, 1, 10)).toBeCloseTo(94.3, 9);
  });
});
