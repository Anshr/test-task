import { describe, expect, it } from 'vitest';
import { formatBatch, parseLine, runBatch } from './batch';

// ─── parseLine ────────────────────────────────────────────────────────────────

describe('parseLine — valid input', () => {
  it('parses a well-formed line into dist/pile/burn/cap + delivered', () => {
    const r = parseLine('100,500,1,1000');
    expect(r.kind).toBe('ok');
    if (r.kind === 'ok') {
      expect(r.dist).toBe(100);
      expect(r.pile).toBe(500);
      expect(r.burn).toBe(1);
      expect(r.cap).toBe(1000);
      expect(r.delivered).toBe(400);
      expect(r.raw).toBe('100,500,1,1000');
    }
  });

  it('trims surrounding whitespace from the line', () => {
    const r = parseLine('  100,500,1,1000  ');
    expect(r.kind).toBe('ok');
    if (r.kind === 'ok') expect(r.raw).toBe('100,500,1,1000');
  });

  it('accepts zero values', () => {
    const r = parseLine('0,0,0,1');
    expect(r.kind).toBe('ok');
  });
});

describe('parseLine — blank lines', () => {
  it('empty string → blank', () => {
    expect(parseLine('').kind).toBe('blank');
  });

  it('whitespace-only string → blank', () => {
    expect(parseLine('   ').kind).toBe('blank');
  });
});

describe('parseLine — error cases', () => {
  it('too few fields', () => {
    const r = parseLine('10,20,1');
    expect(r.kind).toBe('error');
    if (r.kind === 'error') expect(r.reason).toMatch(/expected 4/);
  });

  it('too many fields', () => {
    const r = parseLine('10,20,1,10,5');
    expect(r.kind).toBe('error');
    if (r.kind === 'error') expect(r.reason).toMatch(/expected 4/);
  });

  it('non-numeric field', () => {
    const r = parseLine('10,abc,1,10');
    expect(r.kind).toBe('error');
    if (r.kind === 'error') expect(r.reason).toMatch(/non-negative integer/);
  });

  it('rejects floats (spec requires integers)', () => {
    const r = parseLine('10.5,100,1,10');
    expect(r.kind).toBe('error');
  });

  it('rejects negative integers', () => {
    const r = parseLine('-10,100,1,10');
    expect(r.kind).toBe('error');
  });

  it('rejects scientific notation', () => {
    const r = parseLine('1e3,3000,1,1000');
    expect(r.kind).toBe('error');
  });

  it('rejects hex notation', () => {
    const r = parseLine('0x10,100,1,10');
    expect(r.kind).toBe('error');
  });

  it('preserves the raw input string on error', () => {
    const r = parseLine('  bad,input  ');
    expect(r.kind).toBe('error');
    if (r.kind === 'error') expect(r.raw).toBe('bad,input');
  });
});

// ─── runBatch ─────────────────────────────────────────────────────────────────

describe('runBatch', () => {
  it('returns one entry per input line', () => {
    const results = runBatch('100,500,1,1000\n1000,500,1,1000');
    expect(results).toHaveLength(2);
    expect(results[0]?.kind).toBe('ok');
    expect(results[1]?.kind).toBe('ok');
  });

  it('preserves blank lines as { kind: blank }', () => {
    const results = runBatch('100,500,1,1000\n\n1000,500,1,1000');
    expect(results).toHaveLength(3);
    expect(results[1]?.kind).toBe('blank');
  });

  it('drops only the trailing sentinel from a final newline', () => {
    const results = runBatch('100,500,1,1000\n');
    expect(results).toHaveLength(1);
  });

  it('returns [] for empty input', () => {
    expect(runBatch('')).toEqual([]);
  });

  it('handles CRLF line endings', () => {
    const results = runBatch('100,500,1,1000\r\n1000,500,1,1000\r\n');
    expect(results).toHaveLength(2);
  });

  it('mixes valid, blank, and error lines independently', () => {
    const results = runBatch('100,500,1,1000\nbad\n\n1000,500,1,1000');
    expect(results[0]?.kind).toBe('ok');
    expect(results[1]?.kind).toBe('error');
    expect(results[2]?.kind).toBe('blank');
    expect(results[3]?.kind).toBe('ok');
  });
});

// ─── formatBatch ─────────────────────────────────────────────────────────────

describe('formatBatch', () => {
  it('renders ok lines as "<raw> -> <delivered>"', () => {
    const results = runBatch('100,500,1,1000');
    expect(formatBatch(results)).toBe('100,500,1,1000 -> 400');
  });

  it('renders error lines as "<raw> -> error: <reason>"', () => {
    const results = runBatch('bad');
    expect(formatBatch(results)).toMatch(/bad -> error:/);
  });

  it('renders blank lines as empty strings', () => {
    const results = runBatch('100,500,1,1000\n\n100,500,1,1000');
    const lines = formatBatch(results).split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[1]).toBe('');
  });

  it('returns empty string for no results', () => {
    expect(formatBatch([])).toBe('');
  });
});
