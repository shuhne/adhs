# ADHS Self-Assessment (WHO ASRS v1.1)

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

## Nutzung

Es ist kein Build-Schritt nötig. Du kannst die App auf zwei Wegen starten:

**1. Direkt im Browser öffnen**

```
index.html im Browser öffnen (Doppelklick genügt)
```

**2. Über einen lokalen Webserver** (empfohlen, damit `app.js` zuverlässig lädt)

```bash
# Python 3
python3 -m http.server 8000
# danach: http://localhost:8000
```

## Aufbau

| Datei         | Inhalt                                                      |
| ------------- | ----------------------------------------------------------- |
| `index.html`  | Markup, Styles (Tailwind CDN) und Layout aller Screens      |
| `app.js`      | Zustandsverwaltung, Fragenkatalog und Scoring-Logik         |

Das Styling nutzt das [Tailwind CSS](https://tailwindcss.com/) CDN-Script –
für ein Hobby-Projekt bewusst ohne Build-Pipeline gehalten.

## Quelle

Fragebogen: **WHO Adult ADHD Self-Report Scale (ASRS-v1.1) Symptom Checklist.**
Kessler RC, et al. (2005), in Zusammenarbeit mit der Weltgesundheitsorganisation.

## Weiterführende Hilfen (Deutschland)

- [ADHS-Infoportal (Zentrales ADHS-Netz)](https://www.adhs.info/)
- [ADHS Deutschland e.V.](https://www.adhs-deutschland.de/)

## Lizenz

[MIT](LICENSE) – ohne Gewähr. Die Nutzung erfolgt auf eigene Verantwortung;
siehe Haftungsausschluss in der Lizenz und den medizinischen Hinweis oben.
