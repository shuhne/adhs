export type Role = 'self' | 'external' | 'clinician';

export interface ResponseOption {
  value: number;
  label: string;
}

export interface ResponseScale {
  id: string;
  options: ResponseOption[];
}

export interface ItemScoringMeta {
  /** Indices of response values that count as clinically relevant (WHO shaded boxes). */
  shaded?: number[];
}

export interface Item {
  id: string;
  text: string;
  domain?: string;
  part?: string;
  label?: string;
  scoringMeta?: ItemScoringMeta;
}

/**
 * M0 implements only 'shaded-count' (covers ASRS: total shaded + per-domain subscores).
 * Future kinds ('sum' for WURS-K, 'custom') are added in M2 when needed.
 */
export type ScoringSpec = { kind: 'shaded-count' };

export interface Band {
  min: number;
  max: number;
  severity: 'negative' | 'positive' | string;
  label: string;
  narrative: string;
}

export interface InstrumentSubset {
  id: string;
  label: string;
  itemIds: string[];
}

export interface Instrument {
  id: string;
  name: string;
  version: string;
  source: string;
  license: 'free' | 'restricted';
  roles: Role[];
  scale: ResponseScale;
  items: Item[];
  scoring: ScoringSpec;
  /** Bands are matched against the primary (total) score. */
  interpretation: Band[];
  subsets?: InstrumentSubset[];
}

export type Answers = Record<string, number>;

export interface ScoreResult {
  total: number;
  max: number;
  domains?: Record<string, number>;
}
