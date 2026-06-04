# ADR 0006 — Rahmung als Decision-Support & Lizenz-/Regulatorik-Leitplanken

- **Status:** Akzeptiert
- **Datum:** 2026-06-04
- **Kontext-Modul:** Programmweit

## Kontext

Eine ADHS-Diagnose darf ausschließlich durch qualifizierte Fachpersonen gestellt werden; es gibt
keinen Einzeltest. Zugleich nutzen wir etablierte Instrumente, von denen mehrere
urheberrechtlich geschützt sind. Der Prototyp ist intern, könnte aber zum Produkt reifen.

## Entscheidung

1. **Rahmung:** Die App positioniert sich durchgängig als **Decision-Support / Forschungsprototyp**
   und stellt **keine autonome Diagnose**. Medizinischer Disclaimer bleibt sichtbar; jedes Ergebnis
   ist Orientierung/Unterstützung, kein klinisches Urteil. Die deterministische Logik liefert
   nachvollziehbare Herleitungen statt eines Black-Box-Verdikts.

2. **Lizenzstatus je Instrument** wird im Datenmodell geführt (`license: 'free' | 'restricted'`):
   - **Frei nutzbar:** ASRS v1.1 (WHO), WURS-K.
   - **Geschützt (Lizenz für Produktisierung nötig):** DIVA-5, CAARS, WRI, ADHS-SB (HASE).
   - Im internen Prototyp werden geschützte Instrumente **strukturell/prototypisch** abgebildet;
     vor jeder Veröffentlichung/Produktisierung ist die Lizenzlage zu klären bzw. zu erwerben.

3. **Regulatorik-Leitplanke:** Sobald aus dem Prototyp ein Produkt mit diagnostischer
   Zweckbestimmung wird, ist eine **Medizinprodukt-/MDR-Einstufung** sowie ein Datenschutz-/
   Sicherheitskonzept zu prüfen (siehe Roadmap, übergreifende Themen).

## Konsequenzen

- Klare ethische/rechtliche Linie für alle Module; UI-Texte und Befunde formulieren entsprechend.
- Der `license`-Status ist verpflichtendes Feld jeder Instrument-Definition — verhindert, dass
  geschützte Inhalte unbemerkt in eine Veröffentlichung geraten.
- Produktisierung erfordert eigene, hier bewusst ausgeklammerte Arbeitspakete (Lizenzen, MDR,
  Sicherheit).
