import type { Band } from './types';

export function interpret(bands: Band[], score: number): Band {
  const band = bands.find((b) => score >= b.min && score <= b.max);
  if (!band) throw new Error(`No band for score ${score}`);
  return band;
}
