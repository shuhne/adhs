import type { Instrument } from '../engine/types';

export function ResponseMatrix({
  instrument,
  itemIds,
  answers,
}: {
  instrument: Instrument;
  itemIds: string[];
  answers: Record<string, number>;
}) {
  const items = instrument.items.filter((i) => itemIds.includes(i.id));
  return (
    <table className="w-full text-left text-xs border-collapse">
      <thead>
        <tr className="border-b border-slate-200 text-slate-500">
          <th className="py-2 px-2 w-1/2">Frage</th>
          {instrument.scale.options.map((o) => (
            <th key={o.value} className="py-2 px-1 text-center">{o.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((item) => {
          const userAnswer = answers[item.id];
          return (
            <tr key={item.id} className="border-b border-slate-100">
              <td className="py-2 px-2 text-slate-700">{item.text}</td>
              {instrument.scale.options.map((o) => {
                const shaded = item.scoringMeta?.shaded?.includes(o.value) ?? false;
                const chosen = userAnswer === o.value;
                return (
                  <td
                    key={o.value}
                    className={`py-2 px-1 text-center ${shaded ? 'bg-slate-100 border border-dashed border-slate-300' : ''}`}
                  >
                    {chosen ? '✓' : ' '}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
