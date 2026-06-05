import { describe, it, expect } from 'vitest';
import { interpret } from '../src/engine/interpret';
import type { Band } from '../src/engine/types';

const bands: Band[] = [
  { min: 0, max: 3, severity: 'negative', label: 'Negativ', narrative: 'unter Grenzwert' },
  { min: 4, max: 6, severity: 'positive', label: 'Positiv', narrative: 'über Grenzwert' },
];

describe('interpret', () => {
  it('returns the negative band at the boundary (3)', () => {
    expect(interpret(bands, 3).severity).toBe('negative');
  });
  it('returns the positive band at the boundary (4)', () => {
    expect(interpret(bands, 4).severity).toBe('positive');
  });
  it('throws when no band matches', () => {
    expect(() => interpret(bands, 7)).toThrow(/no band/i);
  });
});
