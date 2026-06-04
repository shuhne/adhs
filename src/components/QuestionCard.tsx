import type { Item, ResponseScale } from '../engine/types';

export function QuestionCard({
  item,
  scale,
  selected,
  onSelect,
}: {
  item: Item;
  scale: ResponseScale;
  selected: number | undefined;
  onSelect: (value: number) => void;
}) {
  return (
    <div>
      {item.label && <span className="text-xs font-medium text-brand-600 uppercase tracking-wide">{item.label}</span>}
      <h2 className="text-xl md:text-2xl font-bold font-display text-slate-800 mb-6">{item.text}</h2>
      <div className="space-y-2.5">
        {scale.options.map((opt) => {
          const active = selected === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => onSelect(opt.value)}
              className={`w-full p-3.5 px-4 rounded-xl border text-left font-medium transition flex items-center justify-between ${
                active ? 'border-2 border-brand-500 bg-brand-50/20 text-brand-900' : 'border-slate-200 hover:border-brand-500'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
