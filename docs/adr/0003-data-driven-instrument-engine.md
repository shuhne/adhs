# ADR 0003 — Datengetriebene Instrument-Engine

- **Status:** Akzeptiert
- **Datum:** 2026-06-04
- **Kontext-Modul:** M0 (Basis für M1–M5)

## Kontext

Der klinische Prozess nutzt viele Instrumente (ASRS, WURS-K, ADHS-SB, CAARS, DIVA-5-Kriterien …).
Würde jedes Instrument eigenes UI und eigene Auswertungslogik mitbringen, entstünde massive
Duplikation und die medizinische Korrektheit wäre über viele Stellen verstreut.

## Entscheidung

Jedes Instrument ist eine **Daten-Definition** (`Instrument`: Items, Antwortskala, Scoring-Spec,
Interpretations-Bänder, Rollen, Lizenzstatus). Eine generische Engine **rendert und wertet** jedes
Instrument aus seiner Definition aus:

- `scoring.ts` und `interpret.ts` sind **reine Funktionen** — die klinische Korrektheit liegt
  zentral und ist vollständig unit-testbar.
- Scoring ist **deklarativ** (`count-in-set`, `sum`, `domain-subscores`) mit einer
  **Custom-Funktion** als Escape-Hatch für Sonderfälle.

Folge: Ein neues Instrument kostet i. d. R. nur eine neue Definitionsdatei, kein neues UI.

## Alternativen

- **Pro Instrument eigene Komponente/Logik:** flexibler im Einzelfall, aber duplikativ, schwer
  testbar, fehleranfällig bei medizinischen Cutoffs.

## Konsequenzen

- M0 muss das Schema sorgfältig entwerfen (etwas mehr Vorabaufwand).
- M2/M3 (weitere Instrumente) werden dadurch sehr günstig.
- DIVA-5 (M1) ist kein klassisches Item-Instrument, sondern kriteriengeführt — es nutzt eine
  erweiterte, aber kompatible Struktur (in M1-Spec zu detaillieren).
