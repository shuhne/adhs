# ADHS Self-Assessment (WHO ASRS v1.1)

> **Hinweis (ab M0):** Dieses Repository entwickelt sich vom statischen ASRS-Screener zu einem
> internen Forschungsprototyp (React/TypeScript-SPA), der den klinischen ADHS-Diagnoseprozess
> abbilden soll. Die ursprüngliche Single-File-App liegt unter [`legacy/`](legacy/). Siehe
> [Roadmap](docs/roadmap.md), [M0-Spec](docs/superpowers/specs/2026-06-04-m0-foundation-design.md)
> und die [ADRs](docs/adr/README.md).

Ein schlanker, datenschutzfreundlicher Online-Selbsttest zur **ersten Orientierung**
bei Verdacht auf ADHS im Erwachsenenalter. Basiert auf der **Adult ADHD Self-Report
Scale (ASRS v1.1)** der Weltgesundheitsorganisation (WHO).

Die App läuft vollständig im Browser – **es werden keinerlei Daten an einen Server
gesendet oder gespeichert.** Alle Antworten und die Auswertung bleiben lokal auf
deinem Gerät.

> [!WARNING]
> **Keine medizinische Diagnose.** Dieses Screening ersetzt **keine** ärztliche
> oder psychologische Untersuchung. Ein positives oder negatives Ergebnis ist
> lediglich eine statistische Indikation. Bei Leidensdruck oder Verdacht wende dich
> an eine Fachärztin/einen Facharzt (Psychiatrie), eine Psychotherapeutin/einen
> Psychotherapeuten oder eine entsprechende Beratungsstelle.

## Funktionen

- **Kurztest** (Teil A, 6 Fragen) – der statistisch stärkste WHO-Screener
- **Vollständiger Test** (alle 18 ASRS-Kriterien, Teil A & B) mit Aufschlüsselung
  nach den Domänen *Unaufmerksamkeit* und *Hyperaktivität/Impulsivität*
- Auswertung nach dem offiziellen WHO-„Shaded-Box"-Schema (Grenzwert ≥ 4 in Teil A)
- Antwort-Matrix und **druckbarer Befundbericht (PDF)** als Vorbereitungshilfe für
  einen Arzttermin
- Vollständig auf Deutsch, responsive, ohne Tracking

## Entwicklung

```bash
npm install
npm run dev      # Entwicklungsserver (Vite)
npm test         # Unit-Tests (Vitest)
npm run build    # Produktions-Build (tsc -b && vite build)
```

## Aufbau

| Pfad             | Inhalt                                                             |
| ---------------- | ----------------------------------------------------------------- |
| `src/engine/`    | Framework-unabhängige Kernlogik: Typen, Scoring, Interpretation    |
| `src/instruments/` | Instrument-Definitionen (z. B. ASRS v1.1) als Daten              |
| `src/session/`   | Sitzungs-/Rollenmodell, IndexedDB-Persistenz, JSON-Export/Import   |
| `src/routes/`, `src/components/`, `src/report/` | React-Views, UI-Bausteine, Druck-/PDF-Bericht |
| `legacy/`        | Ursprüngliche statische Single-File-App (zur Referenz)             |

Die klinische Logik (Scoring, ASRS-Cutoff, Interpretation) liegt zentral und ist
unit-getestet. Architekturentscheidungen sind in den [ADRs](docs/adr/README.md)
dokumentiert.

## Quelle

Fragebogen: **WHO Adult ADHD Self-Report Scale (ASRS-v1.1) Symptom Checklist.**
Kessler RC, et al. (2005), in Zusammenarbeit mit der Weltgesundheitsorganisation.

## Weiterführende Hilfen (Deutschland)

- [ADHS-Infoportal (Zentrales ADHS-Netz)](https://www.adhs.info/)
- [ADHS Deutschland e.V.](https://www.adhs-deutschland.de/)

## Lizenz

[MIT](LICENSE) – ohne Gewähr. Die Nutzung erfolgt auf eigene Verantwortung;
siehe Haftungsausschluss in der Lizenz und den medizinischen Hinweis oben.
