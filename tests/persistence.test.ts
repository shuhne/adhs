import { describe, it, expect, beforeEach } from 'vitest';
import { saveSession, getAllSessions, deleteSession, getSession } from '../src/session/persistence';
import { createSession } from '../src/session/factory';

describe('persistence (IndexedDB via fake-indexeddb)', () => {
  beforeEach(async () => {
    for (const s of await getAllSessions()) await deleteSession(s.id);
  });

  it('saves and reads a session back unchanged', async () => {
    const s = createSession('Alias');
    await saveSession(s);
    const loaded = await getSession(s.id);
    expect(loaded).toEqual(s);
  });

  it('lists all saved sessions', async () => {
    await saveSession(createSession('A'));
    await saveSession(createSession('B'));
    expect(await getAllSessions()).toHaveLength(2);
  });

  it('deletes a session', async () => {
    const s = createSession('A');
    await saveSession(s);
    await deleteSession(s.id);
    expect(await getSession(s.id)).toBeUndefined();
  });
});
