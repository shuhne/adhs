# ADR 0004 — Drei Beurteiler-Rollen ab Tag 1 (Selbst / Fremd / Kliniker)

- **Status:** Akzeptiert
- **Datum:** 2026-06-04
- **Kontext-Modul:** M0 (genutzt ab M1/M3)

## Kontext

Eine fachgerechte ADHS-Diagnostik beruht auf mehreren Perspektiven: Selbstbeurteilung des
Patienten, **Fremdanamnese** durch Bezugspersonen (gegen Masking/Unter-/Überschätzung) und der
**klinikergeführten** Exploration/Interview. Der Kliniker-Anteil hat für den Prototyp Priorität.

## Entscheidung

Das Datenmodell kennt von Anfang an **drei Rollen**: `self`, `external`, `clinician`. Antworten
werden pro `(instrumentId, raterId)` getrennt gespeichert. M0 befüllt nur `self` (ASRS), aber die
Struktur steht, sodass M1 (Kliniker) und M3 (Fremd) ohne Schema-Migration aufsetzen können.

## Alternativen

- **Nur Selbstbeurteilung:** einfacher, aber die Fremdanamnese — ein zentrales klinisches Element —
  fehlte; späterer Umbau teuer.
- **Selbst + Fremd ohne Kliniker:** verschenkt die Priorität (professionelle Kliniker-Simulation).

## Konsequenzen

- Minimaler Mehraufwand im M0-Datenmodell, großer Nutzen für Folgemodule.
- Ermöglicht den **Selbst-/Fremd-Vergleich** (M3) und die kliniker­geführte Bewertung (M1)
  ohne Brüche.
