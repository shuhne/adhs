# Klinik-Prototyp — Programm-Roadmap

Ausbau der ASRS-Screening-App zu einem internen Forschungsprototyp, der den klinischen,
multimodalen ADHS-Diagnoseprozess für Erwachsene möglichst treu abbildet. Ziel: Machbarkeit für
ein späteres Telemedizin-Tool (in Zusammenarbeit mit Ärzten) bewerten.

Jedes Modul durchläuft einen eigenen Zyklus **Design-Spec → Implementierungsplan → Umsetzung**.
Reihenfolge: **Fundament zuerst** (siehe [ADR 0001](adr/0001-tech-stack-spa.md)). Querschnittliche
Entscheidungen sind in den [ADRs](adr/) festgehalten.

## Klinischer roter Faden

Anamnese → Hausaufgaben-Fragebögen (Selbst/Fremd) → strukturiertes Interview (Kliniker) →
Differential-/Ausschlussdiagnostik → Synthese/Befund.

## Module

| Modul | Inhalt | Status | Spec |
| --- | --- | --- | --- |
| **M0 — Fundament** | Engine, Rollen-/Sitzungsmodell, IndexedDB, Export/Import, PDF, ASRS-Port, Tests | **Designed, bereit für Plan** | [Spec](superpowers/specs/2026-06-04-m0-foundation-design.md) |
| **M1 — Kliniker-Kern** | Strukturiertes Interview (DIVA-5-Logik) + Befund-Synthese-Skelett, Hybrid-KI-Einstieg | Geplant | – |
| **M2 — Selbst-Batterie** | WURS-K (Kindheit), ADHS-SB (aktuell) neben ASRS | Geplant | – |
| **M3 — Fremdbeurteilung** | CAARS-F-artige Parallelform, Selbst-/Fremd-Vergleich | Geplant | – |
| **M4 — Differential** | Komorbiditäts-Screen, Verlaufslogik, medizinische Ausschluss-Checkliste | Geplant | – |
| **M5 — Befund-Ausbau** | Aggregation, DSM-5/ICD-11-Entscheidungsunterstützung, KI-Befundtext, voller PDF-Bericht | Geplant | – |

---

## M0 — Fundament (designed)

Technisches Fundament für alle Module. Siehe vollständige
[Design-Spec](superpowers/specs/2026-06-04-m0-foundation-design.md).
Liefert: lauffähige React/TS-SPA, datengetriebene Instrument-Engine, Sitzungs-/Rollenmodell,
lokale Persistenz, JSON-Export/Import, PDF-Befund, ASRS portiert + getestet.

## M1 — Kliniker-Kern (Priorität nach M0)

Bildet die Goldstandard-Säule ab: das vom Kliniker geführte strukturierte Interview.

- **Strukturiertes Interview nach DIVA-5-Logik:** 18 DSM-Kriterien (9 Unaufmerksamkeit,
  9 Hyperaktivität/Impulsivität), je **zweimal** erhoben — Erwachsenenalter **und** retrospektiv
  Kindheit. Pro Kriterium konkrete Alltagsbeispiele als Prompts; der Kliniker erfasst Evidenz und
  bewertet, ob das Kriterium erfüllt ist.
- **Deterministische Entscheidungslogik (DSM-5/ICD-11):** Kriterienanzahl-Schwellen,
  Onset in der Kindheit, situationsübergreifende Ausprägung, klinische Beeinträchtigung.
  Vollständig regelbasiert und auditierbar.
- **Hybrid-KI-Einstieg ([ADR 0005](adr/0005-hybrid-clinician-simulation.md)):** LLM generiert
  adaptive Vertiefungsfragen und formuliert den Befundtext; die klinische Entscheidung bleibt
  regelbasiert. Benötigt eine minimale serverseitige Proxy-Funktion für den API-Key (erste
  Backend-Ausnahme).
- **Befund-Synthese-Skelett:** führt ASRS + Interview-Ergebnis zu einem ersten strukturierten
  Befund zusammen (Vollausbau in M5).
- **Lizenz:** DIVA-5 ist urheberrechtlich geschützt — Struktur prototypisch, für Produktisierung
  Lizenz nötig ([ADR 0006](adr/0006-decision-support-framing-and-licensing.md)).

## M2 — Selbst-Batterie

Erweitert die Selbstbeurteilung um die im Verfahren üblichen „Hausaufgaben"-Fragebögen.

- **WURS-K (Kurzform, 25 Items):** retrospektive Erfassung der Kindheitssymptomatik (Alter 8–10),
  Cutoff ≥ 30. Frei nutzbar.
- **ADHS-SB (18 Items):** aktuelle Symptomstärke entlang der ICD-10/DSM-IV-Kriterien.
  Geschützt (HASE) — Lizenz für Produkt nötig.
- Beide als reine Engine-Definitionen — kein neues UI dank M0.

## M3 — Fremdbeurteilung

- **CAARS-F-artige Parallelform** für eine Bezugsperson (Partner/Eltern) über die `external`-Rolle.
- **Selbst-/Fremd-Vergleich:** Gegenüberstellung der Wahrnehmungen (Masking/Unter-/Überschätzung
  sichtbar machen).
- Geschützt (CAARS) — Lizenz für Produkt nötig.

## M4 — Differential- & Ausschlussdiagnostik

- **Komorbiditäts-/Differential-Screen:** Depression, Bipolar, Borderline, Angststörungen —
  inkl. Abgrenzungslogik (phasisch vs. chronisch, Identitätsstörung, konkrete Ängste etc.).
- **Verlaufserfassung:** chronisch-durchgängig vs. phasenhaft.
- **Medizinische Ausschluss-Checkliste:** Labor (TSH, Eisen/Ferritin), EKG/Blutdruck-Baseline,
  ggf. EEG — als zu erfassende/„mitzubringende" Befunde dokumentiert (keine Messung in der App).

## M5 — Befund-Ausbau

- **Aggregation** aller Evidenz über Instrumente und Rollen hinweg.
- **DSM-5/ICD-11-Entscheidungsunterstützung:** transparente Herleitung des Gesamteindrucks.
- **KI-Befundtext:** ausformulierter klinischer Bericht (Decision-Support, kein autonomes Urteil).
- **Vollständiger PDF-Bericht** als Vorbereitungs-/Übergabedokument.

## Übergreifende, modulunabhängige Themen (nicht im Prototyp, vor Produktisierung)

- Backend, Accounts, Patient-/Arzt-Zugang, DSGVO-/Sicherheitskonzept.
- Medizinprodukt-/MDR-Einstufung.
- Lizenzierung aller geschützten Instrumente.
