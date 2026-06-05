import { create } from 'zustand';
import type { Role } from '../engine/types';
import type { Session } from './types';
import { createSession as makeSession, ensureRater, setAnswer } from './factory';
import { saveSession, getAllSessions, deleteSession as deleteFromDb } from './persistence';

interface SessionStore {
  sessions: Session[];
  activeId: string | null;
  loadAll: () => Promise<void>;
  newSession: (alias: string, birthYear?: number) => string;
  setActive: (id: string | null) => void;
  active: () => Session | undefined;
  addRater: (role: Role) => string;
  answer: (instrumentId: string, raterId: string, itemId: string, value: number) => void;
  importSession: (session: Session) => void;
  remove: (id: string) => Promise<void>;
}

function persist(session: Session) {
  void saveSession(session);
}

export const useSessionStore = create<SessionStore>((set, get) => ({
  sessions: [],
  activeId: null,

  loadAll: async () => {
    const sessions = await getAllSessions();
    set({ sessions });
  },

  newSession: (alias, birthYear) => {
    const session = makeSession(alias, birthYear);
    persist(session);
    set((s) => ({ sessions: [...s.sessions, session], activeId: session.id }));
    return session.id;
  },

  setActive: (id) => set({ activeId: id }),

  active: () => get().sessions.find((s) => s.id === get().activeId),

  addRater: (role) => {
    const current = get().active();
    if (!current) throw new Error('No active session');
    const [updated, raterId] = ensureRater(current, role);
    persist(updated);
    set((s) => ({ sessions: s.sessions.map((x) => (x.id === updated.id ? updated : x)) }));
    return raterId;
  },

  answer: (instrumentId, raterId, itemId, value) => {
    const current = get().active();
    if (!current) throw new Error('No active session');
    const updated = setAnswer(current, instrumentId, raterId, itemId, value);
    persist(updated);
    set((s) => ({ sessions: s.sessions.map((x) => (x.id === updated.id ? updated : x)) }));
  },

  importSession: (session) => {
    persist(session);
    set((s) => {
      const others = s.sessions.filter((x) => x.id !== session.id);
      return { sessions: [...others, session], activeId: session.id };
    });
  },

  remove: async (id) => {
    await deleteFromDb(id);
    set((s) => ({
      sessions: s.sessions.filter((x) => x.id !== id),
      activeId: s.activeId === id ? null : s.activeId,
    }));
  },
}));
