import { describe, it, expect } from 'vitest';
import { asrs } from '../src/instruments/asrs';
import { getInstrument } from '../src/engine/registry';
import { scoreInstrument } from '../src/engine/scoring';
import { interpret } from '../src/engine/interpret';
import type { Answers } from '../src/engine/types';

describe('ASRS instrument', () => {
  it('has 18 items and two subsets', () => {
    expect(asrs.items).toHaveLength(18);
    expect(asrs.subsets?.map((s) => s.id).sort()).toEqual(['full', 'short']);
    expect(asrs.subsets?.find((s) => s.id === 'short')?.itemIds).toHaveLength(6);
  });

  it('is resolvable from the registry', () => {
    expect(getInstrument('asrs').name).toBe(asrs.name);
  });

  it('scores Part A below cutoff as negative', () => {
    // Items 1-3 shaded sets include [2,3,4]; items 4-6 include [3,4]. Answer everything 0.
    const answers: Answers = {};
    for (const item of asrs.items) answers[item.id] = 0;
    const partA = scoreInstrument(asrs, answers, 'short');
    expect(partA.total).toBe(0);
    expect(interpret(asrs.interpretation, partA.total).severity).toBe('negative');
  });

  it('scores Part A at/above cutoff (4) as positive', () => {
    const answers: Answers = {};
    // q1,q2,q3 = "Manchmal"(2) -> shaded; q4 = "Oft"(3) -> shaded; rest 0
    answers['asrs-1'] = 2; answers['asrs-2'] = 2; answers['asrs-3'] = 2; answers['asrs-4'] = 3;
    answers['asrs-5'] = 0; answers['asrs-6'] = 0;
    const partA = scoreInstrument(asrs, answers, 'short');
    expect(partA.total).toBe(4);
    expect(interpret(asrs.interpretation, partA.total).severity).toBe('positive');
  });

  it('computes domain subscores over the full set', () => {
    const answers: Answers = {};
    for (const item of asrs.items) answers[item.id] = 4; // "Sehr oft" -> shaded for all
    const full = scoreInstrument(asrs, answers);
    expect(full.domains?.inattention).toBe(9);
    expect(full.domains?.hyperactivity).toBe(9);
    expect(full.total).toBe(18);
  });
});
