import { useNavigate } from 'react-router-dom';
import { useSessionStore } from '../session/store';
import { asrs } from '../instruments/asrs';
import { Button, Card } from '../ui/primitives';

export function SessionSetup() {
  const navigate = useNavigate();
  const active = useSessionStore((s) => s.active());
  const addRater = useSessionStore((s) => s.addRater);

  if (!active) {
    return (
      <Card className="max-w-2xl mx-auto">
        <p className="text-sm text-slate-500">Keine aktive Sitzung.</p>
        <Button className="mt-4" onClick={() => navigate('/')}>Zur Startseite</Button>
      </Card>
    );
  }

  const begin = (subsetId: string) => {
    addRater('self'); // M0: ASRS is a self-report instrument
    navigate(`/run/${asrs.id}?subset=${subsetId}`);
  };

  return (
    <Card className="max-w-2xl mx-auto space-y-5">
      <h2 className="text-2xl font-bold font-display text-slate-800">Test-Modus wählen</h2>
      <p className="text-sm text-slate-500">Sitzung: {active.subject.alias}</p>
      <div className="grid gap-4 md:grid-cols-2">
        {asrs.subsets!.map((subset) => (
          <button
            key={subset.id}
            onClick={() => begin(subset.id)}
            className="p-5 rounded-xl border border-slate-200 hover:border-brand-500 text-left transition"
          >
            <h3 className="font-bold text-slate-800 mb-1">{subset.label}</h3>
            <p className="text-xs text-slate-500">{subset.itemIds.length} Fragen</p>
          </button>
        ))}
      </div>
    </Card>
  );
}
