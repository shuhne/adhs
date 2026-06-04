import { useState, type ReactNode } from 'react';
import { Button, Card } from '../ui/primitives';

export function DisclaimerGate({ children }: { children: ReactNode }) {
  const [accepted, setAccepted] = useState(false);
  if (accepted) return <>{children}</>;
  return (
    <Card className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold font-display text-slate-800 mb-4">Wichtiger Hinweis</h2>
      <p className="text-sm text-slate-600 mb-3">
        Forschungsprototyp – Decision-Support, <strong>keine autonome Diagnose</strong>. Dieses Werkzeug
        ersetzt keine ärztliche oder psychologische Untersuchung. Alle Daten bleiben lokal in Ihrem Browser.
      </p>
      <label className="flex items-start gap-3 cursor-pointer my-4 text-sm text-slate-600">
        <input type="checkbox" className="mt-1" onChange={(e) => setAccepted(e.target.checked)} />
        Ich habe den Hinweis gelesen und verstanden.
      </label>
    </Card>
  );
}
