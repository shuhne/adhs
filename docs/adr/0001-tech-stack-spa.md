# ADR 0001 — Tech-Stack: Vite + React + TypeScript (echte SPA)

- **Status:** Akzeptiert
- **Datum:** 2026-06-04
- **Kontext-Modul:** M0 (gilt programmweit)

## Kontext

Die Bestands-App ist ein statisches Single-File-Projekt (`index.html` + `app.js`). Der Prototyp
soll den klinischen Prozess „maximal ausgereift" abbilden und perspektivisch zu einem echten
Telemedizin-Produkt reifen. Das übersteigt die Ein-Datei-Struktur (mehrere Module, geteilter
State, Routing, Persistenz, Tests, Komponenten).

## Entscheidung

Wir bauen eine **echte SPA mit Build-Toolchain: Vite + React + TypeScript**. Reihenfolge des
Aufbaus: **Fundament zuerst** — die Engine, das Datenmodell und die Infrastruktur entstehen vor
den fachlich komplexen Modulen.

## Alternativen

- **Strukturiertes Vanilla, kein Build:** schneller Start, aber skaliert schlecht Richtung
  Produkt (keine Typsicherheit, keine Komponenten, mehr Eigenbau).
- **Svelte/Vue statt React:** valide; React gewählt wegen größtem Ökosystem, Doku und
  Verfügbarkeit von Entwicklern/Bibliotheken Richtung echtes Produkt/Team.

## Konsequenzen

- TypeScript erzwingt ein klares Datenmodell (Instrument, Session) — Nutzen über alle Module.
- Build-/Test-Toolchain (Vite, Vitest) nötig; etwas mehr Setup als statisch.
- Die Bestands-App wird abgelöst; Vorschlag: als `legacy/` im Repo erhalten.
