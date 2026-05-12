import { transport } from './transport';

export interface LineOk {
  kind: 'ok';
  raw: string;
  dist: number;
  pile: number;
  burn: number;
  cap: number;
  delivered: number;
}

export interface LineError {
  kind: 'error';
  raw: string;
  reason: string;
}

export interface LineBlank {
  kind: 'blank';
}

export type ParsedLine = LineOk | LineError | LineBlank;

function parseNonNegInt(token: string): number | null {
  const s = token.trim();
  if (!/^\d+$/.test(s)) return null;
  return parseInt(s, 10);
}

/**
 * Parse a single "D,N,F,C" CSV line as specified by the brief.
 *
 * For batch input, D, N, F, C must be integers in decimal notation
 * (the brief explicitly requires this). The `transport()` function
 * itself still accepts real numbers — only the textual batch format
 * is integer-restricted.
 *
 * Result shapes:
 *   - blank/whitespace-only line → { kind: 'blank' }
 *   - malformed line             → { kind: 'error', reason }
 *   - well-formed line           → { kind: 'ok', dist, pile, burn, cap, delivered }
 */
export function parseLine(raw: string): ParsedLine {
  const trimmed = raw.trim();

  if (trimmed === '') return { kind: 'blank' };

  const parts = trimmed.split(',');
  if (parts.length !== 4) {
    return {
      kind: 'error',
      raw: trimmed,
      reason: `expected 4 comma-separated values, got ${parts.length}`,
    };
  }

  const values = parts.map(parseNonNegInt);
  if (values.some(v => v === null)) {
    return {
      kind: 'error',
      raw: trimmed,
      reason: 'each value must be a non-negative integer',
    };
  }

  const [dist, pile, burn, cap] = values as [number, number, number, number];
  return {
    kind: 'ok',
    raw: trimmed,
    dist,
    pile,
    burn,
    cap,
    delivered: transport(dist, pile, burn, cap),
  };
}

/**
 * Process the full batch input text.
 *
 * The brief requires the program to "write as many lines as the input
 * file had", so blank lines round-trip and malformed lines are reported
 * inline rather than silently dropped. A trailing newline at the end of
 * the input is treated as a terminator, not as an extra blank line.
 */
export function runBatch(text: string): ParsedLine[] {
  const lines = text.split(/\r?\n/);
  if (lines.at(-1) === '') lines.pop();
  if (lines.length === 0) return [];
  return lines.map(parseLine);
}

/**
 * Render parsed results to text — one output line per input line, with
 * each non-blank line containing the original input and the computed X.
 */
export function formatBatch(results: ParsedLine[]): string {
  return results
    .map(r => {
      if (r.kind === 'blank') return '';
      if (r.kind === 'error') return `${r.raw} -> error: ${r.reason}`;
      return `${r.raw} -> ${r.delivered}`;
    })
    .join('\n');
}
