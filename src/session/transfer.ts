import { type Session, CURRENT_SCHEMA_VERSION } from './types';

export function serializeSession(session: Session): string {
  return JSON.stringify(session, null, 2);
}

/** Migrates an untyped raw object up to the current schema, filling defaults. */
function migrate(raw: Record<string, unknown>): Session {
  const version = typeof raw.schemaVersion === 'number' ? raw.schemaVersion : 0;
  if (version > CURRENT_SCHEMA_VERSION) {
    throw new Error(`Cannot import session from a newer schema version (${version})`);
  }
  // v0/v1 -> current: ensure required containers exist.
  return {
    id: String(raw.id ?? crypto.randomUUID()),
    schemaVersion: CURRENT_SCHEMA_VERSION,
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
    updatedAt: String(raw.updatedAt ?? new Date().toISOString()),
    subject: (raw.subject as Session['subject']) ?? { alias: 'Unbenannt' },
    raters: (raw.raters as Session['raters']) ?? [],
    responses: (raw.responses as Session['responses']) ?? {},
    clinicianNotes: raw.clinicianNotes as string | undefined,
    results: raw.results as Record<string, unknown> | undefined,
    status: (raw.status as Session['status']) ?? {},
  };
}

export function parseSession(json: string): Session {
  const raw = JSON.parse(json) as Record<string, unknown>;
  return migrate(raw);
}
