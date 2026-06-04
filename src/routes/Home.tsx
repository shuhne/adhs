import { useNavigate } from 'react-router-dom';
import { useSessionStore } from '../session/store';
import { parseSession } from '../session/transfer';
import { Button, Card } from '../ui/primitives';
import type { ChangeEvent } from 'react';

export function Home() {
  const navigate = useNavigate();
  const sessions = useSessionStore((s) => s.sessions);
  const newSession = useSessionStore((s) => s.newSession);
  const setActive = useSessionStore((s) => s.setActive);
  const remove = useSessionStore((s) => s.remove);
  const importSession = useSessionStore((s) => s.importSession);

  const start = () => {
    const alias = `Sitzung ${new Date().toLocaleString('de-DE')}`;
    newSession(alias);
    navigate('/setup');
  };

  const onImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importSession(parseSession(await file.text()));
    navigate('/setup');
  };

  return (
    <Card className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold font-display text-slate-900 mb-1">ADHS Assessment-Prototyp</h1>
        <p className="text-slate-500 text-sm">Forschungsprototyp – Decision-Support, keine autonome Diagnose.</p>
      </div>

      <Button onClick={start}>Neue Sitzung starten</Button>

      <label className="block text-sm text-slate-500">
        Sitzung importieren (JSON):
        <input type="file" accept="application/json" className="block mt-1 text-xs" onChange={onImport} />
      </label>

      <div>
        <h2 className="text-sm font-bold uppercase text-slate-400 mb-2">Gespeicherte Sitzungen</h2>
        {sessions.length === 0 && <p className="text-sm text-slate-400">Noch keine Sitzungen.</p>}
        <ul className="space-y-2">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center justify-between border border-slate-100 rounded-lg p-3">
              <button
                className="text-left text-sm font-medium text-brand-700 hover:underline"
                onClick={() => {
                  setActive(s.id);
                  navigate('/setup');
                }}
              >
                {s.subject.alias}
              </button>
              <button className="text-xs text-slate-400 hover:text-red-600" onClick={() => void remove(s.id)}>
                Löschen
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
