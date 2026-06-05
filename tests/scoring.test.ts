import { describe, it, expect } from 'vitest';
import { scoreInstrument, getScopedItems } from '../src/engine/scoring';
import type { Instrument } from '../src/engine/types';

const inst: Instrument = {
  id: 'demo', name: 'Demo', version: '1', source: 'test', license: 'free',
  roles: ['self'],
  scale: { id: 's', options: [{ value: 0, label: 'Nie' }, { value: 1, label: 'Selten' }, { value: 2, label: 'Oft' }] },
  items: [
    { id: 'q1', domain: 'a', scoringMeta: { shaded: [2] }, text: 'x' },
    { id: 'q2', domain: 'a', scoringMeta: { shaded: [1, 2] }, text: 'y' },
    { id: 'q3', domain: 'b', scoringMeta: { shaded: [2] }, text: 'z' },
  ],
  scoring: { kind: 'shaded-count' },
  interpretation: [],
  subsets: [{ id: 'first', label: 'First two', itemIds: ['q1', 'q2'] }],
};

describe('scoreInstrument', () => {
  it('counts answers that fall in shaded sets', () => {
    const r = scoreInstrument(inst, { q1: 2, q2: 0, q3: 2 });
    expect(r.total).toBe(2);
    expect(r.max).toBe(3);
  });

  it('produces per-domain subscores', () => {
    const r = scoreInstrument(inst, { q1: 2, q2: 1, q3: 0 });
    expect(r.domains).toEqual({ a: 2, b: 0 });
    expect(r.total).toBe(2);
  });

  it('treats missing answers as not shaded', () => {
    const r = scoreInstrument(inst, { q1: 2 });
    expect(r.total).toBe(1);
  });

  it('scores only the items in a subset', () => {
    const r = scoreInstrument(inst, { q1: 2, q2: 2, q3: 2 }, 'first');
    expect(r.total).toBe(2);
    expect(r.max).toBe(2);
  });

  it('throws for an unknown subset', () => {
    expect(() => getScopedItems(inst, 'nope')).toThrow(/unknown subset/i);
  });
});
