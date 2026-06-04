import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getInstrument } from '../engine/registry';
import { getScopedItems } from '../engine/scoring';
import { useSessionStore } from '../session/store';
import { Card, Button } from '../ui/primitives';
import { ProgressBar } from '../components/ProgressBar';
import { QuestionCard } from '../components/QuestionCard';

export function Runner() {
  const { instrumentId = '' } = useParams();
  const [params] = useSearchParams();
  const subsetId = params.get('subset') ?? undefined;
  const navigate = useNavigate();

  const instrument = getInstrument(instrumentId);
  const items = getScopedItems(instrument, subsetId);

  const active = useSessionStore((s) => s.active());
  const answer = useSessionStore((s) => s.answer);
  const [index, setIndex] = useState(0);

  const selfRater = active?.raters.find((r) => r.role === 'self');

  if (!active || !selfRater) {
    return (
      <Card className="max-w-2xl mx-auto">
        <p className="text-sm text-slate-500">Keine aktive Sitzung. Bitte zuerst eine Sitzung einrichten.</p>
        <Button className="mt-4" onClick={() => navigate('/')}>Zur Startseite</Button>
      </Card>
    );
  }

  const raterId = selfRater.id;
  const item = items[index];
  const selected = active.responses[instrumentId]?.[raterId]?.answers[item.id];

  const choose = (value: number) => {
    answer(instrumentId, raterId, item.id, value);
    setTimeout(() => {
      if (index < items.length - 1) setIndex(index + 1);
      else navigate(`/results/${instrumentId}?subset=${subsetId ?? ''}`);
    }, 200);
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <div className="flex justify-between text-xs text-slate-400 mb-2">
        <span>{instrument.name}</span>
        <span>Frage {index + 1} von {items.length}</span>
      </div>
      <ProgressBar current={index} total={items.length} />
      <QuestionCard item={item} scale={instrument.scale} selected={selected} onSelect={choose} />
      <div className="flex justify-between mt-6 pt-5 border-t border-slate-100">
        <button
          className="text-sm text-slate-500 disabled:opacity-30"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          Zurück
        </button>
      </div>
    </Card>
  );
}
