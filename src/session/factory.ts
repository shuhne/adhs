import type { Role } from '../engine/types';
import { type Session, CURRENT_SCHEMA_VERSION } from './types';

export function newId(): string {
  return crypto.randomUUID();
}

const ROLE_LABELS: Record<Role, string> = {
  self: 'Selbstbeurteilung',
  external: 'Fremdbeurteilung',
  clinician: 'Kliniker',
};

export function createSession(alias: string, birthYear?: number): Session {
  const now = new Date().toISOString();
  return {
    id: newId(),
    schemaVersion: CURRENT_SCHEMA_VERSION,
    createdAt: now,
    updatedAt: now,
    subject: birthYear === undefined ? { alias } : { alias, birthYear },
    raters: [],
    responses: {},
    status: {},
  };
}

/** Returns [updatedSession, raterId]. Reuses an existing rater of the same role. */
export function ensureRater(session: Session, role: Role): [Session, string] {
  const existing = session.raters.find((r) => r.role === role);
  if (existing) return [session, existing.id];
  const rater = { id: newId(), role, label: ROLE_LABELS[role] };
  return [{ ...session, raters: [...session.raters, rater], updatedAt: new Date().toISOString() }, rater.id];
}

export function setAnswer(
  session: Session,
  instrumentId: string,
  raterId: string,
  itemId: string,
  value: number,
): Session {
  const byInstrument = session.responses[instrumentId] ?? {};
  const forRater = byInstrument[raterId] ?? { answers: {} };
  return {
    ...session,
    updatedAt: new Date().toISOString(),
    responses: {
      ...session.responses,
      [instrumentId]: {
        ...byInstrument,
        [raterId]: { ...forRater, answers: { ...forRater.answers, [itemId]: value } },
      },
    },
  };
}
