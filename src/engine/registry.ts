import type { Instrument } from './types';
import { asrs } from '../instruments/asrs';

const INSTRUMENTS: Record<string, Instrument> = {
  [asrs.id]: asrs,
};

export function getInstrument(id: string): Instrument {
  const instrument = INSTRUMENTS[id];
  if (!instrument) throw new Error(`Unknown instrument: ${id}`);
  return instrument;
}

export function allInstruments(): Instrument[] {
  return Object.values(INSTRUMENTS);
}
