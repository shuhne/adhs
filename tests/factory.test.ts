import { describe, it, expect } from 'vitest';
import { createSession, ensureRater, setAnswer } from '../src/session/factory';

describe('session factory', () => {
  it('creates a pseudonymous session with schema version and timestamps', () => {
    const s = createSession('Alias-1', 1990);
    expect(s.id).toMatch(/.+/);
    expect(s.schemaVersion).toBe(1);
    expect(s.subject).toEqual({ alias: 'Alias-1', birthYear: 1990 });
    expect(s.raters).toEqual([]);
    expect(s.responses).toEqual({});
  });

  it('ensureRater creates one rater per role and is idempotent', () => {
    let s = createSession('A');
    const [s1, id1] = ensureRater(s, 'self');
    const [s2, id2] = ensureRater(s1, 'self');
    expect(id1).toBe(id2);
    expect(s2.raters).toHaveLength(1);
    expect(s2.raters[0].role).toBe('self');
  });

  it('setAnswer stores answers per instrument and rater', () => {
    let s = createSession('A');
    const [s1, raterId] = ensureRater(s, 'self');
    const s2 = setAnswer(s1, 'asrs', raterId, 'asrs-1', 2);
    expect(s2.responses['asrs'][raterId].answers['asrs-1']).toBe(2);
  });
});
