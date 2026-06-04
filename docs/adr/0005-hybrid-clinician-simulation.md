# ADR 0005 — Hybride Kliniker-Simulation (deterministische Logik + LLM)

- **Status:** Akzeptiert
- **Datum:** 2026-06-04
- **Kontext-Modul:** M1 (Entscheidung jetzt festgehalten; Umsetzung ab M1)

## Kontext

Der Kliniker soll „fachgerecht simuliert" werden. Zwei Pole: rein deterministische strukturierte
Erfassung (nachvollziehbar, valide, aber starr) vs. rein LLM-geführtes Gespräch (natürlich,
adaptiv, aber nicht-deterministisch und mit Validitäts-/Sicherheitsrisiko).

## Entscheidung

**Hybrid:**

- **Deterministisches klinisches Gerüst** trägt die Substanz: DIVA-5-Kriterienführung, Scoring und
  die **DSM-5/ICD-11-Entscheidungslogik** sind regelbasiert und auditierbar.
- **LLM (Claude) nur unterstützend:** generiert adaptive Vertiefungsfragen zu Kriterien und
  formuliert den **Befundtext** aus. Es trifft **keine** diagnostische Entscheidung.
- Der API-Key wird über eine **minimale serverseitige Proxy-Funktion** geschützt (nicht im
  Browser). Diese ist die einzige Backend-Ausnahme zu [ADR 0002](0002-local-first-persistence.md)
  und verarbeitet keine persistente Patientendaten.
- KI-Funktionen sind **feature-flagged** und optional, sodass der deterministische Kern jederzeit
  eigenständig lauffähig bleibt.

## Alternativen

- **Rein deterministisch:** maximal prüfbar, aber wenig „ausgereift"/natürlich.
- **Rein LLM-geführt:** nah am echten Gespräch, aber nicht reproduzierbar, höheres Risiko,
  ungeeignet als belastbarer Kern.

## Konsequenzen

- Klinische Aussagen bleiben reproduzierbar und erklärbar; KI verbessert nur Ergonomie und
  Textqualität.
- Ab M1 wird eine schlanke Proxy-Funktion (z. B. Serverless) und ein API-Key-Handling nötig.
- Prompt-/Ausgabequalität der KI muss separat getestet werden (kein Einfluss auf die Entscheidung,
  aber auf die Befundformulierung).
