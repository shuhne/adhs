import { describe, it, expect } from 'vitest';
import { serializeSession, parseSession } from '../src/session/transfer';
import { createSession, setAnswer, ensureRater } from '../src/session/factory';

describe('transfer', () => {
  it('round-trips a session through JSON unchanged', () => {
    let s = createSession('Alias', 1990);
    const [s1, raterId] = ensureRater(s, 'self');
    const s2 = setAnswer(s1, 'asrs', raterId, 'asrs-1', 3);
    const restored = parseSession(serializeSession(s2));
    expect(restored).toEqual(s2);
  });

  it('migrates a session that is missing the status field', () => {
    const s = createSession('Alias');
    const raw = JSON.parse(serializeSession(s));
    delete raw.status;
    const restored = parseSession(JSON.stringify(raw));
    expect(restored.status).toEqual({});
  });

  it('rejects a session from a newer schema version', () => {
    const s = createSession('Alias');
    const raw = JSON.parse(serializeSession(s));
    raw.schemaVersion = 99;
    expect(() => parseSession(JSON.stringify(raw))).toThrow(/newer schema/i);
  });

  it('rejects malformed JSON', () => {
    expect(() => parseSession('{not json')).toThrow();
  });
});
