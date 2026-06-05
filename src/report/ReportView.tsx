import type { Instrument } from '../engine/types';
import { ResponseMatrix } from '../components/ResponseMatrix';

export function ReportView({
  instrument,
  itemIds,
  answers,
  alias,
}: {
  instrument: Instrument;
  itemIds: string[];
  answers: Record<string, number>;
  alias: string;
}) {
  return (
    <div className="print-only">
      <h2 className="text-xl font-bold border-b-2 border-slate-800 pb-2 mb-4">
        Screening-Befundbericht – {instrument.name}
      </h2>
      <p className="text-xs text-slate-500 mb-2">Sitzung: {alias} · Ausgestellt: {new Date().toLocaleDateString('de-DE')}</p>
      <ResponseMatrix instrument={instrument} itemIds={itemIds} answers={answers} />
    </div>
  );
}
