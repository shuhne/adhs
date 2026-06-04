# M0 Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the ASRS screener as a React/TypeScript SPA with a data-driven instrument engine, role/session model, local persistence, JSON export/import, and a printable report — proving the pipeline end-to-end with the ported ASRS v1.1.

**Architecture:** Framework-independent engine (`src/engine`) holds pure scoring/interpretation functions and instrument definitions. A Zustand store (`src/session`) owns the active session and persists to IndexedDB. React Router views drive a generic instrument `Runner`. See the [M0 design spec](../specs/2026-06-04-m0-foundation-design.md) and [ADRs 0001–0006](../../adr/README.md).

**Tech Stack:** Vite, React 18, TypeScript, Tailwind CSS, React Router, Zustand, `idb` (IndexedDB), Vitest + `fake-indexeddb`.

---

## File Structure

```
legacy/                          legacy single-file app (moved, kept for reference)
  index.html, app.js
src/
  engine/
    types.ts                     Instrument, Item, ResponseScale, ScoringSpec, Band, Session-agnostic types
    scoring.ts                   scoreInstrument(), getScopedItems() — pure
    interpret.ts                 interpret() — pure
    registry.ts                  instrument registry (id -> Instrument)
  instruments/
    asrs.ts                      ASRS v1.1 definition
  session/
    types.ts                     Session, Rater, InstrumentResponse, Role
    factory.ts                   createSession(), newId(), ensureRater() helpers — pure
    store.ts                     Zustand store + persistence subscription
    persistence.ts               IndexedDB CRUD via idb
    transfer.ts                  serialize/parse/migrate JSON sessions
  components/
    DisclaimerGate.tsx
    ProgressBar.tsx
    QuestionCard.tsx
    ResponseMatrix.tsx
  routes/
    Home.tsx                     session list + disclaimer gate + new session
    SessionSetup.tsx             pick role + ASRS test mode
    Runner.tsx                   generic instrument wizard
    Results.tsx                  score, interpretation, matrix, print action
  report/
    ReportView.tsx               print-only structured report
  ui/
    primitives.tsx               Button, Card, Badge
  App.tsx, main.tsx, index.css
tests/
  scoring.test.ts
  interpret.test.ts
  asrs.test.ts
  factory.test.ts
  persistence.test.ts
  transfer.test.ts
```

---

## Task 0: Project scaffold & tooling

**Files:**
- Move: `index.html` → `legacy/index.html`, `app.js` → `legacy/app.js`
- Create: Vite project files (`package.json`, `vite.config.ts`, `tsconfig*.json`, `src/`, root `index.html`)
- Create: `tailwind.config.js`, `postcss.config.js`, `src/index.css`
- Modify: `.gitignore`

- [ ] **Step 1: Move the legacy app out of the way**

```bash
mkdir -p legacy
git mv index.html legacy/index.html
git mv app.js legacy/app.js
```

- [ ] **Step 2: Scaffold Vite (React + TS) into a temp dir, then merge into root**

The repo root is not empty (docs/, legacy/, README, LICENSE), so scaffold in a temp dir and move the app files up. Do NOT overwrite our `README.md` or `LICENSE`.

```bash
npm create vite@latest tmp-scaffold -- --template react-ts
mv tmp-scaffold/index.html ./index.html
mv tmp-scaffold/vite.config.ts ./vite.config.ts
mv tmp-scaffold/tsconfig.json ./tsconfig.json
mv tmp-scaffold/tsconfig.node.json ./tsconfig.node.json
mv tmp-scaffold/tsconfig.app.json ./tsconfig.app.json 2>/dev/null || true
mv tmp-scaffold/package.json ./package.json
mv tmp-scaffold/eslint.config.js ./eslint.config.js 2>/dev/null || true
rm -rf tmp-scaffold/src        # we create our own src
rm -rf tmp-scaffold
mkdir -p src public
```

- [ ] **Step 3: Install runtime + dev dependencies**

```bash
npm install
npm install react-router-dom zustand idb
npm install -D tailwindcss@^3 postcss autoprefixer vitest jsdom fake-indexeddb @types/node
npx tailwindcss init -p
```

- [ ] **Step 4: Configure Tailwind** — replace `tailwind.config.js` with:

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'], display: ['Plus Jakarta Sans', 'sans-serif'] },
      colors: {
        brand: {
          50: '#f4f8fa', 100: '#e8f0f5', 200: '#cadedb', 300: '#a1c2cf', 400: '#6f9ebe',
          500: '#487da8', 600: '#38638b', 700: '#2f5172', 800: '#29435d', 900: '#24394f', 950: '#152230',
        },
      },
    },
  },
  plugins: [],
};
```

- [ ] **Step 5: Create `src/index.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@media print {
  .no-print { display: none !important; }
  .print-only { display: block !important; }
}
.print-only { display: none; }
```

- [ ] **Step 6: Configure Vitest** — add a `test` block to `vite.config.ts` so it reads:

```ts
/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    globals: true,
  },
});
```

- [ ] **Step 7: Create `tests/setup.ts`** (wire fake-indexeddb for all tests)

```ts
import 'fake-indexeddb/auto';
```

- [ ] **Step 8: Add scripts to `package.json`** — ensure the `scripts` block contains:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 9: Append build artifacts to `.gitignore`**

Add these lines to `.gitignore`:

```
node_modules/
dist/
.vite/
```

- [ ] **Step 10: Create a minimal `src/main.tsx` and `src/App.tsx` so the app builds**

`src/main.tsx`:
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

`src/App.tsx`:
```tsx
export default function App() {
  return <div className="p-8 font-sans text-slate-800">ADHS Prototyp – Setup OK</div>;
}
```

Ensure root `index.html` references `/src/main.tsx` (Vite default) and has `<div id="root"></div>`.

- [ ] **Step 11: Verify build and test runner work**

Run: `npm run build`
Expected: build succeeds, `dist/` produced.

Run: `npm test`
Expected: "No test files found" or 0 tests — exits 0 (no errors).

- [ ] **Step 12: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite + React + TS app, move legacy app to legacy/"
```

---

## Task 1: Engine types

**Files:**
- Create: `src/engine/types.ts`

- [ ] **Step 1: Create `src/engine/types.ts`**

```ts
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
```

- [ ] **Step 2: Verify it type-checks**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/engine/types.ts
git commit -m "feat(engine): add core instrument types"
```

---

## Task 2: Scoring (pure, TDD)

**Files:**
- Create: `src/engine/scoring.ts`
- Test: `tests/scoring.test.ts`

- [ ] **Step 1: Write the failing test** — `tests/scoring.test.ts`

```ts
import { describe, it, expect } from 'vitest';
import { scoreInstrument, getScopedItems } from '../src/engine/scoring';
import type { Instrument } from '../src/engine/types';

const inst: Instrument = {
  id: 'demo', name: 'Demo', version: '1', source: 'test', license: 'free',
  roles: ['self'],
  scale: { id: 's', options: [{ value: 0, label: 'Nie' }, { value: 1, label: 'Selten' }, { value: 2, label: 'Oft' }] },
  items: [
    { id: 'q1', domain: 'a', scoringMeta: { shaded: [2] }, text: 'x' },
    { id: 'q2', domain: 'a', scoringMeta: { shaded: [1, 2] }, text: 'y' },
    { id: 'q3', domain: 'b', scoringMeta: { shaded: [2] }, text: 'z' },
  ],
  scoring: { kind: 'shaded-count' },
  interpretation: [],
  subsets: [{ id: 'first', label: 'First two', itemIds: ['q1', 'q2'] }],
};

describe('scoreInstrument', () => {
  it('counts answers that fall in shaded sets', () => {
    const r = scoreInstrument(inst, { q1: 2, q2: 0, q3: 2 });
    expect(r.total).toBe(2);
    expect(r.max).toBe(3);
  });

  it('produces per-domain subscores', () => {
    const r = scoreInstrument(inst, { q1: 2, q2: 1, q3: 0 });
    expect(r.domains).toEqual({ a: 2, b: 0 });
    expect(r.total).toBe(2);
  });

  it('treats missing answers as not shaded', () => {
    const r = scoreInstrument(inst, { q1: 2 });
    expect(r.total).toBe(1);
  });

  it('scores only the items in a subset', () => {
    const r = scoreInstrument(inst, { q1: 2, q2: 2, q3: 2 }, 'first');
    expect(r.total).toBe(2);
    expect(r.max).toBe(2);
  });

  it('throws for an unknown subset', () => {
    expect(() => getScopedItems(inst, 'nope')).toThrow(/unknown subset/i);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/scoring.test.ts`
Expected: FAIL — cannot find module `../src/engine/scoring`.

- [ ] **Step 3: Implement `src/engine/scoring.ts`**

```ts
import type { Instrument, Answers, ScoreResult, Item } from './types';

export function getScopedItems(instrument: Instrument, subsetId?: string): Item[] {
  if (!subsetId) return instrument.items;
  const subset = instrument.subsets?.find((s) => s.id === subsetId);
  if (!subset) throw new Error(`Unknown subset: ${subsetId}`);
  return instrument.items.filter((i) => subset.itemIds.includes(i.id));
}

export function scoreInstrument(
  instrument: Instrument,
  answers: Answers,
  subsetId?: string,
): ScoreResult {
  const items = getScopedItems(instrument, subsetId);
  const domains: Record<string, number> = {};
  let total = 0;

  for (const item of items) {
    if (item.domain && domains[item.domain] === undefined) domains[item.domain] = 0;
    const answer = answers[item.id];
    const isShaded = answer !== undefined && (item.scoringMeta?.shaded?.includes(answer) ?? false);
    if (isShaded) {
      total++;
      if (item.domain) domains[item.domain]++;
    }
  }

  const hasDomains = Object.keys(domains).length > 0;
  return { total, max: items.length, domains: hasDomains ? domains : undefined };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/scoring.test.ts`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add src/engine/scoring.ts tests/scoring.test.ts
git commit -m "feat(engine): add shaded-count scoring with subsets and domains"
```

---

## Task 3: Interpretation (pure, TDD)

**Files:**
- Create: `src/engine/interpret.ts`
- Test: `tests/interpret.test.ts`

- [ ] **Step 1: Write the failing test** — `tests/interpret.test.ts`

```ts
import { describe, it, expect } from 'vitest';
import { interpret } from '../src/engine/interpret';
import type { Band } from '../src/engine/types';

const bands: Band[] = [
  { min: 0, max: 3, severity: 'negative', label: 'Negativ', narrative: 'unter Grenzwert' },
  { min: 4, max: 6, severity: 'positive', label: 'Positiv', narrative: 'über Grenzwert' },
];

describe('interpret', () => {
  it('returns the negative band at the boundary (3)', () => {
    expect(interpret(bands, 3).severity).toBe('negative');
  });
  it('returns the positive band at the boundary (4)', () => {
    expect(interpret(bands, 4).severity).toBe('positive');
  });
  it('throws when no band matches', () => {
    expect(() => interpret(bands, 7)).toThrow(/no band/i);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/interpret.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `src/engine/interpret.ts`**

```ts
import type { Band } from './types';

export function interpret(bands: Band[], score: number): Band {
  const band = bands.find((b) => score >= b.min && score <= b.max);
  if (!band) throw new Error(`No band for score ${score}`);
  return band;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/interpret.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add src/engine/interpret.ts tests/interpret.test.ts
git commit -m "feat(engine): add interpretation band matching"
```

---

## Task 4: ASRS instrument + registry (TDD)

**Files:**
- Create: `src/instruments/asrs.ts`
- Create: `src/engine/registry.ts`
- Test: `tests/asrs.test.ts`

- [ ] **Step 1: Write the failing test** — `tests/asrs.test.ts`

```ts
import { describe, it, expect } from 'vitest';
import { asrs } from '../src/instruments/asrs';
import { getInstrument } from '../src/engine/registry';
import { scoreInstrument } from '../src/engine/scoring';
import { interpret } from '../src/engine/interpret';
import type { Answers } from '../src/engine/types';

describe('ASRS instrument', () => {
  it('has 18 items and two subsets', () => {
    expect(asrs.items).toHaveLength(18);
    expect(asrs.subsets?.map((s) => s.id).sort()).toEqual(['full', 'short']);
    expect(asrs.subsets?.find((s) => s.id === 'short')?.itemIds).toHaveLength(6);
  });

  it('is resolvable from the registry', () => {
    expect(getInstrument('asrs').name).toBe(asrs.name);
  });

  it('scores Part A below cutoff as negative', () => {
    // Items 1-3 shaded sets include [2,3,4]; items 4-6 include [3,4]. Answer everything 0.
    const answers: Answers = {};
    for (const item of asrs.items) answers[item.id] = 0;
    const partA = scoreInstrument(asrs, answers, 'short');
    expect(partA.total).toBe(0);
    expect(interpret(asrs.interpretation, partA.total).severity).toBe('negative');
  });

  it('scores Part A at/above cutoff (4) as positive', () => {
    const answers: Answers = {};
    // q1,q2,q3 = "Manchmal"(2) -> shaded; q4 = "Oft"(3) -> shaded; rest 0
    answers['asrs-1'] = 2; answers['asrs-2'] = 2; answers['asrs-3'] = 2; answers['asrs-4'] = 3;
    answers['asrs-5'] = 0; answers['asrs-6'] = 0;
    const partA = scoreInstrument(asrs, answers, 'short');
    expect(partA.total).toBe(4);
    expect(interpret(asrs.interpretation, partA.total).severity).toBe('positive');
  });

  it('computes domain subscores over the full set', () => {
    const answers: Answers = {};
    for (const item of asrs.items) answers[item.id] = 4; // "Sehr oft" -> shaded for all
    const full = scoreInstrument(asrs, answers);
    expect(full.domains?.inattention).toBe(9);
    expect(full.domains?.hyperactivity).toBe(9);
    expect(full.total).toBe(18);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/asrs.test.ts`
Expected: FAIL — modules not found.

- [ ] **Step 3: Create `src/instruments/asrs.ts`** (ported from `legacy/app.js`)

```ts
import type { Instrument } from '../engine/types';

export const asrs: Instrument = {
  id: 'asrs',
  name: 'ASRS v1.1 (WHO Adult ADHD Self-Report Scale)',
  version: '1.1',
  source: 'WHO Adult ADHD Self-Report Scale (ASRS-v1.1), Kessler RC et al. 2005',
  license: 'free',
  roles: ['self'],
  scale: {
    id: 'asrs-frequency',
    options: [
      { value: 0, label: 'Nie' },
      { value: 1, label: 'Selten' },
      { value: 2, label: 'Manchmal' },
      { value: 3, label: 'Oft' },
      { value: 4, label: 'Sehr oft' },
    ],
  },
  items: [
    { id: 'asrs-1', part: 'A', domain: 'inattention', label: 'Projektabschluss / Detailarbeit', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft haben Sie Probleme, die letzten Feinheiten einer Arbeit zum Abschluss zu bringen, nachdem Sie die wesentlichen Punkte erledigt haben?' },
    { id: 'asrs-2', part: 'A', domain: 'inattention', label: 'Organisationsfähigkeit', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft fällt es Ihnen schwer, Dinge in die Reihe zu bekommen, wenn Sie an einer Aufgabe arbeiten, bei der Organisation gefragt ist?' },
    { id: 'asrs-3', part: 'A', domain: 'inattention', label: 'Termintreue / Gedächtnis', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft haben Sie Probleme, sich an Termine oder Verabredungen zu erinnern?' },
    { id: 'asrs-4', part: 'A', domain: 'inattention', label: 'Vermeidungsverhalten / Fokus', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft vermeiden oder verzögern Sie den Beginn einer Aufgabe, wenn diese viel Konzentration/Denkvermögen erfordert?' },
    { id: 'asrs-5', part: 'A', domain: 'hyperactivity', label: 'Motorische Unruhe', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft zappeln Sie herum oder bewegen Ihre Hände bzw. Füße, wenn Sie längere Zeit stillsitzen müssen?' },
    { id: 'asrs-6', part: 'A', domain: 'hyperactivity', label: 'Innere Getriebenheit', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft fühlen Sie sich übermäßig aktiv und verspüren den Drang, Dinge zu tun, als ob Sie von einem Motor angetrieben würden?' },
    { id: 'asrs-7', part: 'B', domain: 'inattention', label: 'Konzentrationsfehler / Flüchtigkeit', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft machen Sie Flüchtigkeitsfehler, wenn Sie an einem langweiligen oder schwierigen Projekt arbeiten müssen?' },
    { id: 'asrs-8', part: 'B', domain: 'inattention', label: 'Daueraufmerksamkeit', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft haben Sie Schwierigkeiten, die Aufmerksamkeit bei langweiligen oder monotonen Arbeiten aufrechtzuerhalten?' },
    { id: 'asrs-9', part: 'B', domain: 'inattention', label: 'Fokus bei direkter Ansprache', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft haben Sie Schwierigkeiten, sich auf das zu konzentrieren, was Leute sagen, auch wenn sie direkt mit Ihnen sprechen?' },
    { id: 'asrs-10', part: 'B', domain: 'inattention', label: 'Verlegen von Gegenständen', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft verlegen Sie Dinge oder haben Schwierigkeiten, sie wiederzufinden (zu Hause oder bei der Arbeit)?' },
    { id: 'asrs-11', part: 'B', domain: 'inattention', label: 'Umweltablenkbarkeit', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft werden Sie durch Aktivitäten oder Geräusche um Sie herum abgelenkt?' },
    { id: 'asrs-12', part: 'B', domain: 'hyperactivity', label: 'Verlassen des Sitzplatzes', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft verlassen Sie Ihren Platz in Meetings oder in anderen Situationen, in denen erwartet wird, dass Sie sitzen bleiben?' },
    { id: 'asrs-13', part: 'B', domain: 'hyperactivity', label: 'Innere Ruhelosigkeit', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft fühlen Sie sich innerlich unruhig oder zappelig?' },
    { id: 'asrs-14', part: 'B', domain: 'hyperactivity', label: 'Entspannungsfähigkeit', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft haben Sie Schwierigkeiten, sich in Ihrer Freizeit zu entspannen oder zur Ruhe zu kommen?' },
    { id: 'asrs-15', part: 'B', domain: 'hyperactivity', label: 'Rededrang', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft ertappen Sie sich dabei, dass Sie in sozialen Situationen zu viel reden?' },
    { id: 'asrs-16', part: 'B', domain: 'hyperactivity', label: 'Kommunikative Impulsivität', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft beenden Sie Sätze von anderen Personen, bevor diese fertig gesprochen haben?' },
    { id: 'asrs-17', part: 'B', domain: 'hyperactivity', label: 'Geduld / Abwarten', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft haben Sie Schwierigkeiten abzuwarten, bis Sie in Situationen an der Reihe sind, in denen gewartet werden muss?' },
    { id: 'asrs-18', part: 'B', domain: 'hyperactivity', label: 'Unterbrechen von Interaktionen', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft unterbrechen Sie andere, wenn diese beschäftigt sind?' },
  ],
  scoring: { kind: 'shaded-count' },
  interpretation: [
    { min: 0, max: 3, severity: 'negative', label: 'Screener negativ', narrative: 'Ihr Ergebnis im Teil A (Screener) liegt unter dem klinischen Schwellenwert von 4 Punkten. Ihre Antworten weisen auf eine geringere Wahrscheinlichkeit für das Vorliegen von ADHS hin.' },
    { min: 4, max: 6, severity: 'positive', label: 'Screener positiv', narrative: 'Ihr Ergebnis im Teil A (Screener) liegt bei oder über dem klinischen Grenzwert von 4 Punkten. Dies spricht für eine statistisch hohe Symptomkonsistenz mit adultem ADHS.' },
  ],
  subsets: [
    { id: 'short', label: 'Kurztest (Teil A Screener)', itemIds: ['asrs-1', 'asrs-2', 'asrs-3', 'asrs-4', 'asrs-5', 'asrs-6'] },
    { id: 'full', label: 'Vollständiger Test (ASRS v1.1)', itemIds: ['asrs-1', 'asrs-2', 'asrs-3', 'asrs-4', 'asrs-5', 'asrs-6', 'asrs-7', 'asrs-8', 'asrs-9', 'asrs-10', 'asrs-11', 'asrs-12', 'asrs-13', 'asrs-14', 'asrs-15', 'asrs-16', 'asrs-17', 'asrs-18'] },
  ],
};
```

- [ ] **Step 4: Create `src/engine/registry.ts`**

```ts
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
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/asrs.test.ts`
Expected: PASS (5 tests).

- [ ] **Step 6: Commit**

```bash
git add src/instruments/asrs.ts src/engine/registry.ts tests/asrs.test.ts
git commit -m "feat(instruments): port ASRS v1.1 as engine instrument + registry"
```

---

## Task 5: Session types + factory (TDD)

**Files:**
- Create: `src/session/types.ts`
- Create: `src/session/factory.ts`
- Test: `tests/factory.test.ts`

- [ ] **Step 1: Write the failing test** — `tests/factory.test.ts`

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/factory.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Create `src/session/types.ts`**

```ts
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
```

- [ ] **Step 4: Create `src/session/factory.ts`**

```ts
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
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/factory.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 6: Commit**

```bash
git add src/session/types.ts src/session/factory.ts tests/factory.test.ts
git commit -m "feat(session): add session types and pure factory helpers"
```

---

## Task 6: IndexedDB persistence (TDD)

**Files:**
- Create: `src/session/persistence.ts`
- Test: `tests/persistence.test.ts`

- [ ] **Step 1: Write the failing test** — `tests/persistence.test.ts`

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/persistence.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `src/session/persistence.ts`**

```ts
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Session } from './types';

interface AdhsDB extends DBSchema {
  sessions: { key: string; value: Session };
}

const DB_NAME = 'adhs-prototype';
const DB_VERSION = 1;
const STORE = 'sessions';

let dbPromise: Promise<IDBPDatabase<AdhsDB>> | null = null;

function getDb(): Promise<IDBPDatabase<AdhsDB>> {
  if (!dbPromise) {
    dbPromise = openDB<AdhsDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function saveSession(session: Session): Promise<void> {
  const db = await getDb();
  await db.put(STORE, session);
}

export async function getSession(id: string): Promise<Session | undefined> {
  const db = await getDb();
  return db.get(STORE, id);
}

export async function getAllSessions(): Promise<Session[]> {
  const db = await getDb();
  return db.getAll(STORE);
}

export async function deleteSession(id: string): Promise<void> {
  const db = await getDb();
  await db.delete(STORE, id);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/persistence.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add src/session/persistence.ts tests/persistence.test.ts
git commit -m "feat(session): add IndexedDB persistence layer"
```

---

## Task 7: Export/import transfer + migration (TDD)

**Files:**
- Create: `src/session/transfer.ts`
- Test: `tests/transfer.test.ts`

- [ ] **Step 1: Write the failing test** — `tests/transfer.test.ts`

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/transfer.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `src/session/transfer.ts`**

```ts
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/transfer.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 5: Run the full suite**

Run: `npm test`
Expected: PASS — all suites (scoring, interpret, asrs, factory, persistence, transfer).

- [ ] **Step 6: Commit**

```bash
git add src/session/transfer.ts tests/transfer.test.ts
git commit -m "feat(session): add JSON export/import with schema migration"
```

---

## Task 8: Zustand store wired to persistence

**Files:**
- Create: `src/session/store.ts`

- [ ] **Step 1: Implement `src/session/store.ts`**

```ts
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
```

- [ ] **Step 2: Verify type-check**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/session/store.ts
git commit -m "feat(session): add Zustand store wired to persistence"
```

---

## Task 9: UI primitives + disclaimer gate

**Files:**
- Create: `src/ui/primitives.tsx`
- Create: `src/components/DisclaimerGate.tsx`

- [ ] **Step 1: Create `src/ui/primitives.tsx`**

```tsx
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function Button({ children, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`py-2.5 px-5 rounded-lg font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed bg-brand-600 text-white hover:bg-brand-700 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-slate-100 shadow-xl shadow-slate-100/50 rounded-2xl p-6 md:p-8 ${className}`}>
      {children}
    </div>
  );
}

export function Badge({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${className}`}>{children}</span>;
}
```

- [ ] **Step 2: Create `src/components/DisclaimerGate.tsx`**

```tsx
import { useState, type ReactNode } from 'react';
import { Button, Card } from '../ui/primitives';

export function DisclaimerGate({ children }: { children: ReactNode }) {
  const [accepted, setAccepted] = useState(false);
  if (accepted) return <>{children}</>;
  return (
    <Card className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold font-display text-slate-800 mb-4">Wichtiger Hinweis</h2>
      <p className="text-sm text-slate-600 mb-3">
        Forschungsprototyp – Decision-Support, <strong>keine autonome Diagnose</strong>. Dieses Werkzeug
        ersetzt keine ärztliche oder psychologische Untersuchung. Alle Daten bleiben lokal in Ihrem Browser.
      </p>
      <label className="flex items-start gap-3 cursor-pointer my-4 text-sm text-slate-600">
        <input type="checkbox" className="mt-1" onChange={(e) => setAccepted(e.target.checked)} />
        Ich habe den Hinweis gelesen und verstanden.
      </label>
    </Card>
  );
}
```

- [ ] **Step 3: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/ui/primitives.tsx src/components/DisclaimerGate.tsx
git commit -m "feat(ui): add primitives and disclaimer gate"
```

---

## Task 10: Router, Home & SessionSetup routes

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`
- Create: `src/routes/Home.tsx`
- Create: `src/routes/SessionSetup.tsx`

- [ ] **Step 1: Update `src/main.tsx` to add the router**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
```

- [ ] **Step 2: Replace `src/App.tsx` with route definitions**

```tsx
import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useSessionStore } from './session/store';
import { DisclaimerGate } from './components/DisclaimerGate';
import { Home } from './routes/Home';
import { SessionSetup } from './routes/SessionSetup';
import { Runner } from './routes/Runner';
import { Results } from './routes/Results';

export default function App() {
  const loadAll = useSessionStore((s) => s.loadAll);
  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-50 via-blue-50/60 to-slate-100 text-slate-800 font-sans">
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <DisclaimerGate>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/setup" element={<SessionSetup />} />
            <Route path="/run/:instrumentId" element={<Runner />} />
            <Route path="/results/:instrumentId" element={<Results />} />
          </Routes>
        </DisclaimerGate>
      </main>
    </div>
  );
}
```

(`Runner` and `Results` are created in Task 11; the import will resolve once those files exist. Do this task and Task 11 before running `npm run dev`.)

- [ ] **Step 3: Create `src/routes/Home.tsx`**

```tsx
import { useNavigate } from 'react-router-dom';
import { useSessionStore } from '../session/store';
import { parseSession } from '../session/transfer';
import { Button, Card } from '../ui/primitives';
import type { ChangeEvent } from 'react';

export function Home() {
  const navigate = useNavigate();
  const sessions = useSessionStore((s) => s.sessions);
  const newSession = useSessionStore((s) => s.newSession);
  const setActive = useSessionStore((s) => s.setActive);
  const remove = useSessionStore((s) => s.remove);
  const importSession = useSessionStore((s) => s.importSession);

  const start = () => {
    const alias = `Sitzung ${new Date().toLocaleString('de-DE')}`;
    newSession(alias);
    navigate('/setup');
  };

  const onImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importSession(parseSession(await file.text()));
    navigate('/setup');
  };

  return (
    <Card className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold font-display text-slate-900 mb-1">ADHS Assessment-Prototyp</h1>
        <p className="text-slate-500 text-sm">Forschungsprototyp – Decision-Support, keine autonome Diagnose.</p>
      </div>

      <Button onClick={start}>Neue Sitzung starten</Button>

      <label className="block text-sm text-slate-500">
        Sitzung importieren (JSON):
        <input type="file" accept="application/json" className="block mt-1 text-xs" onChange={onImport} />
      </label>

      <div>
        <h2 className="text-sm font-bold uppercase text-slate-400 mb-2">Gespeicherte Sitzungen</h2>
        {sessions.length === 0 && <p className="text-sm text-slate-400">Noch keine Sitzungen.</p>}
        <ul className="space-y-2">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center justify-between border border-slate-100 rounded-lg p-3">
              <button
                className="text-left text-sm font-medium text-brand-700 hover:underline"
                onClick={() => {
                  setActive(s.id);
                  navigate('/setup');
                }}
              >
                {s.subject.alias}
              </button>
              <button className="text-xs text-slate-400 hover:text-red-600" onClick={() => void remove(s.id)}>
                Löschen
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
```

- [ ] **Step 4: Create `src/routes/SessionSetup.tsx`**

```tsx
import { useNavigate } from 'react-router-dom';
import { useSessionStore } from '../session/store';
import { asrs } from '../instruments/asrs';
import { Button, Card } from '../ui/primitives';

export function SessionSetup() {
  const navigate = useNavigate();
  const active = useSessionStore((s) => s.active());
  const addRater = useSessionStore((s) => s.addRater);

  if (!active) {
    return (
      <Card className="max-w-2xl mx-auto">
        <p className="text-sm text-slate-500">Keine aktive Sitzung.</p>
        <Button className="mt-4" onClick={() => navigate('/')}>Zur Startseite</Button>
      </Card>
    );
  }

  const begin = (subsetId: string) => {
    addRater('self'); // M0: ASRS is a self-report instrument
    navigate(`/run/${asrs.id}?subset=${subsetId}`);
  };

  return (
    <Card className="max-w-2xl mx-auto space-y-5">
      <h2 className="text-2xl font-bold font-display text-slate-800">Test-Modus wählen</h2>
      <p className="text-sm text-slate-500">Sitzung: {active.subject.alias}</p>
      <div className="grid gap-4 md:grid-cols-2">
        {asrs.subsets!.map((subset) => (
          <button
            key={subset.id}
            onClick={() => begin(subset.id)}
            className="p-5 rounded-xl border border-slate-200 hover:border-brand-500 text-left transition"
          >
            <h3 className="font-bold text-slate-800 mb-1">{subset.label}</h3>
            <p className="text-xs text-slate-500">{subset.itemIds.length} Fragen</p>
          </button>
        ))}
      </div>
    </Card>
  );
}
```

- [ ] **Step 5: Type-check (will report missing Runner/Results — expected until Task 11)**

Run: `npx tsc --noEmit`
Expected: errors only about `./routes/Runner` and `./routes/Results` not found. Proceed to Task 11.

- [ ] **Step 6: Commit**

```bash
git add src/App.tsx src/main.tsx src/routes/Home.tsx src/routes/SessionSetup.tsx
git commit -m "feat(routes): add router, home (session list/import), and setup"
```

---

## Task 11: Runner, Results, ProgressBar, QuestionCard, ResponseMatrix, Report

**Files:**
- Create: `src/components/ProgressBar.tsx`
- Create: `src/components/QuestionCard.tsx`
- Create: `src/components/ResponseMatrix.tsx`
- Create: `src/report/ReportView.tsx`
- Create: `src/routes/Runner.tsx`
- Create: `src/routes/Results.tsx`

- [ ] **Step 1: Create `src/components/ProgressBar.tsx`**

```tsx
export function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = ((current + 1) / total) * 100;
  return (
    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-6">
      <div className="h-full bg-brand-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/QuestionCard.tsx`**

```tsx
import type { Item, ResponseScale } from '../engine/types';

export function QuestionCard({
  item,
  scale,
  selected,
  onSelect,
}: {
  item: Item;
  scale: ResponseScale;
  selected: number | undefined;
  onSelect: (value: number) => void;
}) {
  return (
    <div>
      {item.label && <span className="text-xs font-medium text-brand-600 uppercase tracking-wide">{item.label}</span>}
      <h2 className="text-xl md:text-2xl font-bold font-display text-slate-800 mb-6">{item.text}</h2>
      <div className="space-y-2.5">
        {scale.options.map((opt) => {
          const active = selected === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => onSelect(opt.value)}
              className={`w-full p-3.5 px-4 rounded-xl border text-left font-medium transition flex items-center justify-between ${
                active ? 'border-2 border-brand-500 bg-brand-50/20 text-brand-900' : 'border-slate-200 hover:border-brand-500'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create `src/components/ResponseMatrix.tsx`**

```tsx
import type { Instrument } from '../engine/types';

export function ResponseMatrix({
  instrument,
  itemIds,
  answers,
}: {
  instrument: Instrument;
  itemIds: string[];
  answers: Record<string, number>;
}) {
  const items = instrument.items.filter((i) => itemIds.includes(i.id));
  return (
    <table className="w-full text-left text-xs border-collapse">
      <thead>
        <tr className="border-b border-slate-200 text-slate-500">
          <th className="py-2 px-2 w-1/2">Frage</th>
          {instrument.scale.options.map((o) => (
            <th key={o.value} className="py-2 px-1 text-center">{o.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((item) => {
          const userAnswer = answers[item.id];
          return (
            <tr key={item.id} className="border-b border-slate-100">
              <td className="py-2 px-2 text-slate-700">{item.text}</td>
              {instrument.scale.options.map((o) => {
                const shaded = item.scoringMeta?.shaded?.includes(o.value) ?? false;
                const chosen = userAnswer === o.value;
                return (
                  <td
                    key={o.value}
                    className={`py-2 px-1 text-center ${shaded ? 'bg-slate-100 border border-dashed border-slate-300' : ''}`}
                  >
                    {chosen ? '✓' : ' '}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
```

- [ ] **Step 4: Create `src/routes/Runner.tsx`**

```tsx
import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getInstrument } from '../engine/registry';
import { getScopedItems } from '../engine/scoring';
import { useSessionStore } from '../session/store';
import { Card, Button } from '../ui/primitives';
import { ProgressBar } from '../components/ProgressBar';
import { QuestionCard } from '../components/QuestionCard';

export function Runner() {
  const { instrumentId = '' } = useParams();
  const [params] = useSearchParams();
  const subsetId = params.get('subset') ?? undefined;
  const navigate = useNavigate();

  const instrument = getInstrument(instrumentId);
  const items = getScopedItems(instrument, subsetId);

  const active = useSessionStore((s) => s.active());
  const answer = useSessionStore((s) => s.answer);
  const [index, setIndex] = useState(0);

  if (!active) {
    return (
      <Card className="max-w-2xl mx-auto">
        <p className="text-sm text-slate-500">Keine aktive Sitzung.</p>
        <Button className="mt-4" onClick={() => navigate('/')}>Zur Startseite</Button>
      </Card>
    );
  }

  const raterId = active.raters.find((r) => r.role === 'self')!.id;
  const item = items[index];
  const selected = active.responses[instrumentId]?.[raterId]?.answers[item.id];

  const choose = (value: number) => {
    answer(instrumentId, raterId, item.id, value);
    setTimeout(() => {
      if (index < items.length - 1) setIndex(index + 1);
      else navigate(`/results/${instrumentId}?subset=${subsetId ?? ''}`);
    }, 200);
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <div className="flex justify-between text-xs text-slate-400 mb-2">
        <span>{instrument.name}</span>
        <span>Frage {index + 1} von {items.length}</span>
      </div>
      <ProgressBar current={index} total={items.length} />
      <QuestionCard item={item} scale={instrument.scale} selected={selected} onSelect={choose} />
      <div className="flex justify-between mt-6 pt-5 border-t border-slate-100">
        <button
          className="text-sm text-slate-500 disabled:opacity-30"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          Zurück
        </button>
      </div>
    </Card>
  );
}
```

- [ ] **Step 5: Create `src/report/ReportView.tsx`**

```tsx
import type { Instrument } from '../engine/types';
import { ResponseMatrix } from '../components/ResponseMatrix';

export function ReportView({
  instrument,
  itemIds,
  answers,
  alias,
}: {
  instrument: Instrument;
  itemIds: string[];
  answers: Record<string, number>;
  alias: string;
}) {
  return (
    <div className="print-only">
      <h2 className="text-xl font-bold border-b-2 border-slate-800 pb-2 mb-4">
        Screening-Befundbericht – {instrument.name}
      </h2>
      <p className="text-xs text-slate-500 mb-2">Sitzung: {alias} · Ausgestellt: {new Date().toLocaleDateString('de-DE')}</p>
      <ResponseMatrix instrument={instrument} itemIds={itemIds} answers={answers} />
    </div>
  );
}
```

- [ ] **Step 6: Create `src/routes/Results.tsx`**

```tsx
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getInstrument } from '../engine/registry';
import { scoreInstrument } from '../engine/scoring';
import { interpret } from '../engine/interpret';
import { useSessionStore } from '../session/store';
import { serializeSession } from '../session/transfer';
import { Card, Button, Badge } from '../ui/primitives';
import { ResponseMatrix } from '../components/ResponseMatrix';
import { ReportView } from '../report/ReportView';

export function Results() {
  const { instrumentId = '' } = useParams();
  const [params] = useSearchParams();
  const subsetId = params.get('subset') || undefined;
  const navigate = useNavigate();

  const instrument = getInstrument(instrumentId);
  const active = useSessionStore((s) => s.active());

  if (!active) {
    return (
      <Card className="max-w-2xl mx-auto">
        <p className="text-sm text-slate-500">Keine aktive Sitzung.</p>
        <Button className="mt-4" onClick={() => navigate('/')}>Zur Startseite</Button>
      </Card>
    );
  }

  const raterId = active.raters.find((r) => r.role === 'self')!.id;
  const answers = active.responses[instrumentId]?.[raterId]?.answers ?? {};

  // Part A drives the cutoff; full set drives domain subscores.
  const partA = scoreInstrument(instrument, answers, 'short');
  const band = interpret(instrument.interpretation, partA.total);
  const isFull = subsetId === 'full';
  const domains = isFull ? scoreInstrument(instrument, answers).domains : undefined;
  const shownItemIds = instrument.subsets!.find((s) => s.id === (subsetId ?? 'short'))!.itemIds;

  const exportJson = () => {
    const blob = new Blob([serializeSession(active)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${active.subject.alias.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4 no-print">
        <span className="text-3xl font-extrabold font-display">{partA.total}/6</span>
        <div>
          <Badge className={band.severity === 'positive' ? 'bg-amber-100 text-amber-800' : 'bg-teal-100 text-teal-800'}>
            {band.label}
          </Badge>
          <p className="text-sm text-slate-600 mt-1">{band.narrative}</p>
        </div>
      </div>

      {domains && (
        <div className="grid md:grid-cols-2 gap-4 no-print">
          <div className="p-4 border border-slate-100 rounded-xl">
            <span className="text-xs font-bold uppercase text-slate-500">Unaufmerksamkeit</span>
            <p className="text-slate-800">{domains.inattention ?? 0} von 9</p>
          </div>
          <div className="p-4 border border-slate-100 rounded-xl">
            <span className="text-xs font-bold uppercase text-slate-500">Hyperaktivität</span>
            <p className="text-slate-800">{domains.hyperactivity ?? 0} von 9</p>
          </div>
        </div>
      )}

      <details className="no-print border border-slate-200 rounded-xl p-4">
        <summary className="cursor-pointer text-sm font-bold text-slate-700">Antwort-Matrix einsehen</summary>
        <div className="mt-3 overflow-x-auto">
          <ResponseMatrix instrument={instrument} itemIds={shownItemIds} answers={answers} />
        </div>
      </details>

      <ReportView instrument={instrument} itemIds={shownItemIds} answers={answers} alias={active.subject.alias} />

      <div className="flex flex-wrap gap-3 no-print pt-4 border-t border-slate-100">
        <Button onClick={() => window.print()}>Bericht drucken / PDF</Button>
        <Button className="bg-slate-100 text-slate-700 hover:bg-slate-200" onClick={exportJson}>Sitzung exportieren (JSON)</Button>
        <Button className="bg-slate-100 text-slate-700 hover:bg-slate-200" onClick={() => navigate('/')}>Startseite</Button>
      </div>
    </Card>
  );
}
```

- [ ] **Step 7: Type-check and build**

Run: `npx tsc --noEmit`
Expected: no errors.

Run: `npm run build`
Expected: build succeeds.

- [ ] **Step 8: Commit**

```bash
git add src/components src/report src/routes/Runner.tsx src/routes/Results.tsx
git commit -m "feat(ui): add runner wizard, results, response matrix, and print report"
```

---

## Task 12: End-to-end verification & docs

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Run the full test suite**

Run: `npm test`
Expected: PASS — all suites (scoring, interpret, asrs, factory, persistence, transfer), 0 failures.

- [ ] **Step 2: Manual smoke test** — Run `npm run dev`, open the local URL, and verify:

1. Disclaimer gate blocks until the checkbox is ticked.
2. "Neue Sitzung starten" → setup → choose "Kurztest" → answer 6 questions (auto-advance works).
3. Results shows `X/6`, a colored band, and the answer matrix.
4. Choose the full test from a new session → results additionally show domain subscores (Unaufmerksamkeit / Hyperaktivität, each /9).
5. "Bericht drucken / PDF" opens the print dialog with the structured report (matrix visible, UI chrome hidden).
6. "Sitzung exportieren (JSON)" downloads a `.json` file.
7. Reload the page → the session still appears under "Gespeicherte Sitzungen" (IndexedDB persistence).
8. On the home page, import the exported `.json` → session loads into setup.

- [ ] **Step 3: Update `README.md`** — replace the "Nutzung" and "Aufbau" sections to reflect the SPA. Add near the top, under the title:

```markdown
> **Hinweis (ab M0):** Dieses Repository entwickelt sich vom statischen ASRS-Screener zu einem
> internen Forschungsprototyp (React/TS-SPA). Die ursprüngliche Single-File-App liegt unter
> [`legacy/`](legacy/). Siehe [Roadmap](docs/roadmap.md) und [M0-Spec](docs/superpowers/specs/2026-06-04-m0-foundation-design.md).

## Entwicklung

```bash
npm install
npm run dev      # Entwicklungsserver
npm test         # Unit-Tests (Vitest)
npm run build    # Produktions-Build
```
```

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "docs: update README for M0 SPA and development workflow"
```

- [ ] **Step 5: Push**

```bash
git push origin main
```

---

## Self-Review Notes (for the implementer)

- **Spec coverage:** Engine (T1–T4), data-driven instrument + ASRS port (T4), session/role model (T5), IndexedDB persistence (T6), JSON export/import + migration (T7), store (T8), disclaimer/decision-support framing (T9), generic runner UI (T10–T11), PDF/print (T11), tests on scoring/interpret/persistence-roundtrip (T2/T3/T6/T7), legacy move (T0). All M0 spec sections map to a task.
- **Out of scope (correctly absent):** DIVA-5/interview (M1), LLM/proxy (M1+), additional instruments (M2/M3), differential (M4), multi-instrument synthesis (M5).
- **Type consistency:** `Session`, `Rater`, `InstrumentResponse` (session/types), `Instrument`/`Item`/`Band`/`ScoreResult` (engine/types), `scoreInstrument(instrument, answers, subsetId?)`, `interpret(bands, score)`, `getInstrument(id)`, store actions (`newSession`, `addRater`, `answer`, `importSession`, `remove`, `active`) are used consistently across tasks.
