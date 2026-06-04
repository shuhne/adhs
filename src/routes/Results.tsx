import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getInstrument } from '../engine/registry';
import { scoreInstrument } from '../engine/scoring';
import { interpret } from '../engine/interpret';
import { useSessionStore } from '../session/store';
import { serializeSession } from '../session/transfer';
import { Card, Button, Badge } from '../ui/primitives';
import { ResponseMatrix } from '../components/ResponseMatrix';
import { ReportView } from '../report/ReportView';

export function Results() {
  const { instrumentId = '' } = useParams();
  const [params] = useSearchParams();
  const subsetId = params.get('subset') || undefined;
  const navigate = useNavigate();

  const instrument = getInstrument(instrumentId);
  const active = useSessionStore((s) => s.active());

  const selfRater = active?.raters.find((r) => r.role === 'self');

  if (!active || !selfRater) {
    return (
      <Card className="max-w-2xl mx-auto">
        <p className="text-sm text-slate-500">Keine aktive Sitzung.</p>
        <Button className="mt-4" onClick={() => navigate('/')}>Zur Startseite</Button>
      </Card>
    );
  }

  const raterId = selfRater.id;
  const answers = active.responses[instrumentId]?.[raterId]?.answers ?? {};

  // Part A drives the cutoff; full set drives domain subscores.
  const partA = scoreInstrument(instrument, answers, 'short');
  const band = interpret(instrument.interpretation, partA.total);
  const isFull = subsetId === 'full';
  const domains = isFull ? scoreInstrument(instrument, answers).domains : undefined;
  const shownItemIds = instrument.subsets!.find((s) => s.id === (subsetId ?? 'short'))!.itemIds;

  const exportJson = () => {
    const blob = new Blob([serializeSession(active)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${active.subject.alias.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4 no-print">
        <span className="text-3xl font-extrabold font-display">{partA.total}/6</span>
        <div>
          <Badge className={band.severity === 'positive' ? 'bg-amber-100 text-amber-800' : 'bg-teal-100 text-teal-800'}>
            {band.label}
          </Badge>
          <p className="text-sm text-slate-600 mt-1">{band.narrative}</p>
        </div>
      </div>

      {domains && (
        <div className="grid md:grid-cols-2 gap-4 no-print">
          <div className="p-4 border border-slate-100 rounded-xl">
            <span className="text-xs font-bold uppercase text-slate-500">Unaufmerksamkeit</span>
            <p className="text-slate-800">{domains.inattention ?? 0} von 9</p>
          </div>
          <div className="p-4 border border-slate-100 rounded-xl">
            <span className="text-xs font-bold uppercase text-slate-500">Hyperaktivität</span>
            <p className="text-slate-800">{domains.hyperactivity ?? 0} von 9</p>
          </div>
        </div>
      )}

      <details className="no-print border border-slate-200 rounded-xl p-4">
        <summary className="cursor-pointer text-sm font-bold text-slate-700">Antwort-Matrix einsehen</summary>
        <div className="mt-3 overflow-x-auto">
          <ResponseMatrix instrument={instrument} itemIds={shownItemIds} answers={answers} />
        </div>
      </details>

      <ReportView instrument={instrument} itemIds={shownItemIds} answers={answers} alias={active.subject.alias} />

      <div className="flex flex-wrap gap-3 no-print pt-4 border-t border-slate-100">
        <Button onClick={() => window.print()}>Bericht drucken / PDF</Button>
        <Button className="bg-slate-100 text-slate-700 hover:bg-slate-200" onClick={exportJson}>Sitzung exportieren (JSON)</Button>
        <Button className="bg-slate-100 text-slate-700 hover:bg-slate-200" onClick={() => navigate('/')}>Startseite</Button>
      </div>
    </Card>
  );
}
