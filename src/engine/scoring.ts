import type { Instrument, Answers, ScoreResult, Item } from './types';

export function getScopedItems(instrument: Instrument, subsetId?: string): Item[] {
  if (!subsetId) return instrument.items;
  const subset = instrument.subsets?.find((s) => s.id === subsetId);
  if (!subset) throw new Error(`Unknown subset: ${subsetId}`);
  return instrument.items.filter((i) => subset.itemIds.includes(i.id));
}

export function scoreInstrument(
  instrument: Instrument,
  answers: Answers,
  subsetId?: string,
): ScoreResult {
  const items = getScopedItems(instrument, subsetId);
  const domains: Record<string, number> = {};
  let total = 0;

  for (const item of items) {
    if (item.domain && domains[item.domain] === undefined) domains[item.domain] = 0;
    const answer = answers[item.id];
    const isShaded = answer !== undefined && (item.scoringMeta?.shaded?.includes(answer) ?? false);
    if (isShaded) {
      total++;
      if (item.domain) domains[item.domain]++;
    }
  }

  const hasDomains = Object.keys(domains).length > 0;
  return { total, max: items.length, domains: hasDomains ? domains : undefined };
}
