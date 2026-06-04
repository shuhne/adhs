# M0 — Fundament: Design-Spec

- **Datum:** 2026-06-04
- **Status:** Genehmigt (Brainstorming abgeschlossen, bereit für Implementierungsplan)
- **Modul:** M0 (Fundament) des Klinik-Prototyp-Programms
- **Zugehörige Dokumente:** [Roadmap](../../roadmap.md), ADRs [0001](../../adr/0001-tech-stack-spa.md)–[0006](../../adr/0006-decision-support-framing-and-licensing.md)

## 1. Kontext & Ziel

Die bestehende App ist ein einseitiges ASRS-v1.1-Screening (statisch, `index.html` + `app.js`).
Sie soll zu einem **internen Forschungsprototyp** ausgebaut werden, der den klinischen,
multimodalen ADHS-Diagnoseprozess für Erwachsene so treu und ausgereift wie möglich abbildet.
Zweck: evaluieren, ob daraus später — in Zusammenarbeit mit Ärzten — ein Telemedizin-Tool
entstehen kann.

Der Gesamtumfang (5 klinische Säulen + Synthese) ist zu groß für eine Spec und wird in Module
zerlegt (siehe [Roadmap](../../roadmap.md)). **Dieses Dokument spezifiziert ausschließlich M0**,
das technische Fundament, auf dem alle weiteren Module aufsetzen.

M0 liefert eine lauffähige React/TypeScript-SPA mit datengetriebener Instrument-Engine,
Sitzungs-/Rollenmodell, lokaler Persistenz, JSON-Export/Import und PDF-Befund — und portiert
das bestehende ASRS als erstes Engine-Instrument inklusive Tests.

## 2. Eckpfeiler-Entscheidungen (siehe ADRs)

| Thema | Entscheidung | ADR |
| --- | --- | --- |
| Tech-Stack | Vite + React + TypeScript, echte SPA mit Build | [0001](../../adr/0001-tech-stack-spa.md) |
| Persistenz | Local-first: IndexedDB + JSON-Export/Import, kein Backend im Prototyp | [0002](../../adr/0002-local-first-persistence.md) |
| Instrumente | Datengetriebene Instrument-Engine (Definitionen statt Code) | [0003](../../adr/0003-data-driven-instrument-engine.md) |
| Rollen | Selbst / Fremd / Kliniker von Tag 1 im Datenmodell | [0004](../../adr/0004-three-rater-roles.md) |
| Kliniker | Hybrid: deterministische Logik + LLM (ab M1, nicht in M0) | [0005](../../adr/0005-hybrid-clinician-simulation.md) |
| Rahmung/Recht | Decision-Support, keine autonome Diagnose; Lizenzstatus je Instrument | [0006](../../adr/0006-decision-support-framing-and-licensing.md) |

## 3. Architektur

### 3.1 Projektstruktur

```
src/
  engine/            framework-unabhängige Kernlogik
    types.ts           Instrument, Item, ResponseScale, ScoringSpec, Interpretation, Band
    scoring.ts         reine Funktion: (Instrument, Answers) -> Score(s)
    interpret.ts       reine Funktion: (Instrument, Score) -> Band (Label, Schweregrad, Text)
    registry.ts        Instrument-Registry (id -> Definition)
  instruments/
    asrs.ts            ASRS v1.1 als Definition (portiert)
  session/
    store.ts           Zustand-Store: aktive Sitzung, Sitzungsliste
    persistence.ts     IndexedDB (idb): Autosave, Laden, Löschen, Schema-Migration
    transfer.ts        JSON Export/Import inkl. Versionsmigration
  report/
    ReportView.tsx     Befund-/Druckansicht (Print-CSS)
  routes/
    Home.tsx           Sitzungsliste/Start, Disclaimer-Gate
    SessionSetup.tsx   Rollen-/Instrumentwahl
    Runner.tsx         generischer Frage-Wizard (instrumentgesteuert)
    Results.tsx        Ergebnis + PDF-Aktion
  components/          Wizard, QuestionCard, ProgressBar, ResponseMatrix, ...
  ui/                 Tailwind-Primitive (Button, Card, Badge)
  App.tsx, main.tsx   Router-Setup
tests/                Vitest: scoring, interpret, persistence-roundtrip
```

### 3.2 Instrument-Engine (Kern)

Jedes klinische Instrument ist eine **Daten-Definition**, kein eigener Code. Die Engine rendert
und wertet beliebige Instrumente generisch aus. Damit kostet ein neues Instrument (WURS-K,
ADHS-SB, CAARS-F) in Folgemodulen nur eine neue Definitionsdatei.

```ts
type ResponseScale = {
  id: string;
  options: { value: number; label: string }[];   // z.B. 0..4: Nie..Sehr oft
};

type Item = {
  id: string;            // stabil, z.B. "asrs-1"
  text: string;
  domain?: string;       // z.B. "inattention" | "hyperactivity"
  part?: string;         // optionale Gruppierung, z.B. "A" | "B"
  scoringMeta?: {
    shaded?: number[];   // WHO Shaded-Box-Indizes (ASRS)
    weight?: number;     // für Summen-Scoring
  };
};

type ScoringSpec =
  | { kind: 'count-in-set'; field: 'shaded' }          // ASRS Teil A
  | { kind: 'sum'; }                                    // WURS-K (später)
  | { kind: 'domain-subscores'; field: 'shaded' }      // ASRS Domänen
  | { kind: 'custom'; fn: string };                     // registrierte Sonderfunktion

type Band = {
  min: number; max: number;                 // Score-Bereich (inkl.)
  severity: 'none' | 'subclinical' | 'positive' | string;
  label: string;
  narrative: string;
};

type Instrument = {
  id: string;
  name: string;
  version: string;
  source: string;                            // Quellenangabe
  license: 'free' | 'restricted';            // siehe ADR 0006
  roles: ('self' | 'external' | 'clinician')[];
  scale: ResponseScale;
  items: Item[];
  scoring: ScoringSpec;
  interpretation: Band[];
  subsets?: { id: string; label: string; itemIds: string[] }[];  // z.B. ASRS Kurztest = Teil A
};
```

- `scoring.ts` und `interpret.ts` sind **reine Funktionen** ohne DOM/State-Abhängigkeit — die
  medizinische Korrektheit lebt hier und ist vollständig unit-testbar.
- Der `custom`-Pfad ist die Escape-Hatch für Instrumente, deren Logik sich nicht deklarativ
  abbilden lässt; registriert über `registry.ts`.

### 3.3 Sitzungs- & Rollenmodell

Die **Sitzung** ist die zentrale, exportierbare Einheit eines Abklärungsfalls.

```ts
type Role = 'self' | 'external' | 'clinician';

type Rater = { id: string; role: Role; label: string };

type InstrumentResponse = {
  answers: Record<string, number>;   // itemId -> gewählter Optionswert
  subsetId?: string;                 // falls eine Teilmenge bearbeitet wurde
  completedAt?: string;
};

type Session = {
  id: string;
  schemaVersion: number;             // für Import-Migrationen
  createdAt: string;
  updatedAt: string;
  subject: { alias: string; birthYear?: number };   // pseudonym, keine Klarnamen nötig
  raters: Rater[];
  responses: Record<string /*instrumentId*/, Record<string /*raterId*/, InstrumentResponse>>;
  clinicianNotes?: string;           // Platzhalter, ab M1 genutzt
  results?: Record<string, unknown>; // gecachte Scores/Interpretationen
  status: Record<string, 'not-started' | 'in-progress' | 'done'>;
};
```

- Alle drei Rollen sind ab Tag 1 modelliert; M0 befüllt nur `self`/ASRS, aber M1 (Kliniker) und
  M3 (Fremd) müssen das Schema nicht umbauen.
- Antworten sind pro `(instrumentId, raterId)` getrennt → ermöglicht den späteren
  Selbst-/Fremd-Vergleich ohne Migration.

### 3.4 Persistenz & Transfer

- **IndexedDB** über `idb`. Autosave nach jeder Antwort. Mehrere Sitzungen lokal verwaltbar
  (Liste, Fortsetzen, Löschen). Nichts wird an einen Server gesendet.
- **Export:** komplette Sitzung als `.json` (Dateiname mit Alias + Datum).
- **Import:** liest JSON, prüft `schemaVersion`, migriert ältere Stände über eine
  Migrations-Kette, lädt als neue/aktualisierte Sitzung.

### 3.5 UI & Rahmung

- React Router; Zustand als geteilter Store. Tailwind, optisch nah am bestehenden ruhigen Design.
- Der generische `Runner` rendert jedes Instrument aus seiner Definition (Wizard, Auto-Advance,
  Fortschritt, Antwort-Matrix wie heute).
- **Durchgängige Rahmung:** sichtbarer Hinweis „Forschungsprototyp — Decision-Support, keine
  autonome Diagnose". Bestehender medizinischer Disclaimer bleibt erhalten und wird ergänzt.

## 4. ASRS-Portierung (erstes Instrument)

Die heutige Logik wird 1:1 in `instruments/asrs.ts` als Definition überführt:

- 18 Items (Teil A 1–6, Teil B 7–18), je `domain` (inattention/hyperactivity) und `shaded`-Set.
- `subsets`: „Kurztest" = Teil A (Items 1–6), „Volltest" = alle 18.
- Scoring: Teil-A-Score via `count-in-set` (Cutoff ≥ 4); Domänen-Subscores via
  `domain-subscores` (je 0–9).
- Interpretation-Bänder: Teil A 0–3 = negativ, 4–6 = positiv (analog heutiger Texte).
- UI repliziert die bestehende UX (Wizard, Auto-Advance, Antwort-Matrix, Druckbericht) als
  React-Komponenten.

Damit ist die End-to-End-Pipeline bewiesen:
Start → Rolle „Selbst" → ASRS-Runner → Scoring/Interpretation → Ergebnis + PDF.

## 5. Tests (Vitest)

Schwerpunkt auf den reinen Funktionen, wo die klinische Korrektheit liegt:

- **Scoring:** ASRS-Cutoff-Grenzfälle (3 vs. 4 Punkte), korrekte Shaded-Set-Zuordnung pro Item,
  Domänen-Subscores (0–9), Kurz- vs. Volltest-Teilmenge.
- **Interpretation:** Band-Auswahl an den Grenzen (z.B. Score 3 → negativ, 4 → positiv).
- **Persistenz-Roundtrip:** speichern → exportieren → importieren ergibt identische Sitzung.

## 6. Scope-Abgrenzung

**In M0 enthalten:** SPA-Gerüst, Engine, Sitzungs-/Rollenmodell, IndexedDB-Persistenz,
JSON-Export/Import, PDF-Befund (Print-CSS), ASRS voll funktionsfähig + getestet, durchgängige
Rahmung/Disclaimer.

**NICHT in M0** (Folgemodule):
- Strukturiertes Interview / DIVA-5-Logik → M1
- KI-Anbindung & Proxy-Funktion → ab M1
- Weitere Instrumente (WURS-K, ADHS-SB, CAARS-F) → M2/M3
- Differential-/Ausschlussdiagnostik → M4
- Befund-Aggregation über mehrere Instrumente → M5

## 7. Risiken & offene Punkte

- **Lizenzen:** Geschützte Instrumente (DIVA-5, CAARS, WRI, ADHS-SB) dürfen für eine spätere
  Produktisierung nicht ohne Lizenz reproduziert werden — siehe [ADR 0006](../../adr/0006-decision-support-framing-and-licensing.md).
  M0 nutzt nur das freie ASRS.
- **Regulatorik:** Ein späteres Produkt könnte als Medizinprodukt (MDR) einzustufen sein. Für den
  internen Prototyp nicht relevant, aber ab Backend/Arzt-Zugang zwingend zu prüfen.
- **KI-Key/Proxy:** Hybrid-KI braucht ab M1 eine serverseitige Proxy-Funktion für den API-Key —
  bewusst aus M0 herausgehalten.
- **Migration der Bestands-App:** Entscheidung, ob die heutige `index.html`/`app.js` im Repo als
  `legacy/` erhalten bleibt oder ersetzt wird (Vorschlag: nach `legacy/` verschieben).
