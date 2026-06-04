# ADR 0002 — Local-first-Persistenz (IndexedDB + JSON-Export/Import)

- **Status:** Akzeptiert
- **Datum:** 2026-06-04
- **Kontext-Modul:** M0 (gilt für die gesamte Prototyp-Phase)

## Kontext

Der Workflow erzeugt sensible Gesundheitsdaten und kann sich über mehrere Schritte/Sitzungen
ziehen (Selbst, Fremd, Kliniker). Für einen internen Prototyp soll der Aufwand klein und der
Datenschutz hoch bleiben, ohne auf Sitzungsverwaltung zu verzichten.

## Entscheidung

**Local-first, kein klassisches Backend** in der Prototyp-Phase:

- Sitzungen werden lokal in **IndexedDB** (via `idb`) gespeichert, Autosave bei jeder Antwort.
- Eine ganze Sitzung lässt sich als **JSON exportieren/importieren** (inkl. `schemaVersion` für
  Migrationen) und als **PDF** (Print-CSS) ausgeben.
- Subjektdaten sind **pseudonym** (Alias, optional Geburtsjahr) — keine Klarnamen nötig.

Einzige geplante Ausnahme: ab M1 eine **minimale serverseitige Proxy-Funktion nur für KI-Calls**
(API-Key-Schutz), siehe [ADR 0005](0005-hybrid-clinician-simulation.md). Sie verarbeitet keine
persistenten Patientendaten.

## Alternativen

- **Flüchtig (nichts speichern):** maximaler Datenschutz, aber kein Fortsetzen langer Assessments,
  keine Sitzungsverwaltung — für einen mehrstufigen klinischen Workflow untauglich.
- **Backend von Anfang an:** näher am Produkt, aber sofort DSGVO-/Sicherheitspflichten und hoher
  Aufwand, bevor die Machbarkeit überhaupt geklärt ist.

## Konsequenzen

- Demobar und datenschutzarm; JSON ist zugleich der Übergabeweg an einen Arzt.
- Kein Multi-Device-Sync, keine zentrale Auswertung — bewusst out of scope.
- Ein späteres Produkt mit Backend/Arzt-Zugang braucht ein eigenes Datenschutz-/Sicherheits- und
  ggf. MDR-Konzept (siehe Roadmap, übergreifende Themen).
