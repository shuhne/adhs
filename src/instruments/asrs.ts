import type { Instrument } from '../engine/types';

export const asrs: Instrument = {
  id: 'asrs',
  name: 'ASRS v1.1 (WHO Adult ADHD Self-Report Scale)',
  version: '1.1',
  source: 'WHO Adult ADHD Self-Report Scale (ASRS-v1.1), Kessler RC et al. 2005',
  license: 'free',
  roles: ['self'],
  scale: {
    id: 'asrs-frequency',
    options: [
      { value: 0, label: 'Nie' },
      { value: 1, label: 'Selten' },
      { value: 2, label: 'Manchmal' },
      { value: 3, label: 'Oft' },
      { value: 4, label: 'Sehr oft' },
    ],
  },
  items: [
    { id: 'asrs-1', part: 'A', domain: 'inattention', label: 'Projektabschluss / Detailarbeit', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft haben Sie Probleme, die letzten Feinheiten einer Arbeit zum Abschluss zu bringen, nachdem Sie die wesentlichen Punkte erledigt haben?' },
    { id: 'asrs-2', part: 'A', domain: 'inattention', label: 'Organisationsfähigkeit', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft fällt es Ihnen schwer, Dinge in die Reihe zu bekommen, wenn Sie an einer Aufgabe arbeiten, bei der Organisation gefragt ist?' },
    { id: 'asrs-3', part: 'A', domain: 'inattention', label: 'Termintreue / Gedächtnis', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft haben Sie Probleme, sich an Termine oder Verabredungen zu erinnern?' },
    { id: 'asrs-4', part: 'A', domain: 'inattention', label: 'Vermeidungsverhalten / Fokus', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft vermeiden oder verzögern Sie den Beginn einer Aufgabe, wenn diese viel Konzentration/Denkvermögen erfordert?' },
    { id: 'asrs-5', part: 'A', domain: 'hyperactivity', label: 'Motorische Unruhe', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft zappeln Sie herum oder bewegen Ihre Hände bzw. Füße, wenn Sie längere Zeit stillsitzen müssen?' },
    { id: 'asrs-6', part: 'A', domain: 'hyperactivity', label: 'Innere Getriebenheit', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft fühlen Sie sich übermäßig aktiv und verspüren den Drang, Dinge zu tun, als ob Sie von einem Motor angetrieben würden?' },
    { id: 'asrs-7', part: 'B', domain: 'inattention', label: 'Konzentrationsfehler / Flüchtigkeit', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft machen Sie Flüchtigkeitsfehler, wenn Sie an einem langweiligen oder schwierigen Projekt arbeiten müssen?' },
    { id: 'asrs-8', part: 'B', domain: 'inattention', label: 'Daueraufmerksamkeit', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft haben Sie Schwierigkeiten, die Aufmerksamkeit bei langweiligen oder monotonen Arbeiten aufrechtzuerhalten?' },
    { id: 'asrs-9', part: 'B', domain: 'inattention', label: 'Fokus bei direkter Ansprache', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft haben Sie Schwierigkeiten, sich auf das zu konzentrieren, was Leute sagen, auch wenn sie direkt mit Ihnen sprechen?' },
    { id: 'asrs-10', part: 'B', domain: 'inattention', label: 'Verlegen von Gegenständen', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft verlegen Sie Dinge oder haben Schwierigkeiten, sie wiederzufinden (zu Hause oder bei der Arbeit)?' },
    { id: 'asrs-11', part: 'B', domain: 'inattention', label: 'Umweltablenkbarkeit', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft werden Sie durch Aktivitäten oder Geräusche um Sie herum abgelenkt?' },
    { id: 'asrs-12', part: 'B', domain: 'hyperactivity', label: 'Verlassen des Sitzplatzes', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft verlassen Sie Ihren Platz in Meetings oder in anderen Situationen, in denen erwartet wird, dass Sie sitzen bleiben?' },
    { id: 'asrs-13', part: 'B', domain: 'hyperactivity', label: 'Innere Ruhelosigkeit', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft fühlen Sie sich innerlich unruhig oder zappelig?' },
    { id: 'asrs-14', part: 'B', domain: 'hyperactivity', label: 'Entspannungsfähigkeit', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft haben Sie Schwierigkeiten, sich in Ihrer Freizeit zu entspannen oder zur Ruhe zu kommen?' },
    { id: 'asrs-15', part: 'B', domain: 'hyperactivity', label: 'Rededrang', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft ertappen Sie sich dabei, dass Sie in sozialen Situationen zu viel reden?' },
    { id: 'asrs-16', part: 'B', domain: 'hyperactivity', label: 'Kommunikative Impulsivität', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft beenden Sie Sätze von anderen Personen, bevor diese fertig gesprochen haben?' },
    { id: 'asrs-17', part: 'B', domain: 'hyperactivity', label: 'Geduld / Abwarten', scoringMeta: { shaded: [3, 4] }, text: 'Wie oft haben Sie Schwierigkeiten abzuwarten, bis Sie in Situationen an der Reihe sind, in denen gewartet werden muss?' },
    { id: 'asrs-18', part: 'B', domain: 'hyperactivity', label: 'Unterbrechen von Interaktionen', scoringMeta: { shaded: [2, 3, 4] }, text: 'Wie oft unterbrechen Sie andere, wenn diese beschäftigt sind?' },
  ],
  scoring: { kind: 'shaded-count' },
  interpretation: [
    { min: 0, max: 3, severity: 'negative', label: 'Screener negativ', narrative: 'Ihr Ergebnis im Teil A (Screener) liegt unter dem klinischen Schwellenwert von 4 Punkten. Ihre Antworten weisen auf eine geringere Wahrscheinlichkeit für das Vorliegen von ADHS hin.' },
    { min: 4, max: 6, severity: 'positive', label: 'Screener positiv', narrative: 'Ihr Ergebnis im Teil A (Screener) liegt bei oder über dem klinischen Grenzwert von 4 Punkten. Dies spricht für eine statistisch hohe Symptomkonsistenz mit adultem ADHS.' },
  ],
  subsets: [
    { id: 'short', label: 'Kurztest (Teil A Screener)', itemIds: ['asrs-1', 'asrs-2', 'asrs-3', 'asrs-4', 'asrs-5', 'asrs-6'] },
    { id: 'full', label: 'Vollständiger Test (ASRS v1.1)', itemIds: ['asrs-1', 'asrs-2', 'asrs-3', 'asrs-4', 'asrs-5', 'asrs-6', 'asrs-7', 'asrs-8', 'asrs-9', 'asrs-10', 'asrs-11', 'asrs-12', 'asrs-13', 'asrs-14', 'asrs-15', 'asrs-16', 'asrs-17', 'asrs-18'] },
  ],
};
