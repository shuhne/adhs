import type { Role } from '../engine/types';

export type { Role };

export interface Rater {
  id: string;
  role: Role;
  label: string;
}

export interface InstrumentResponse {
  answers: Record<string, number>;
  subsetId?: string;
  completedAt?: string;
}

export type ModuleStatus = 'not-started' | 'in-progress' | 'done';

export interface Session {
  id: string;
  schemaVersion: number;
  createdAt: string;
  updatedAt: string;
  subject: { alias: string; birthYear?: number };
  raters: Rater[];
  responses: Record<string, Record<string, InstrumentResponse>>;
  clinicianNotes?: string;
  results?: Record<string, unknown>;
  status: Record<string, ModuleStatus>;
}

export const CURRENT_SCHEMA_VERSION = 1;
