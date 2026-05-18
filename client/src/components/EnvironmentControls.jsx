const PRESETS = [
  { id: 'earth', label: 'Earth', x: 0, y: 1 },
  { id: 'moon', label: 'Moon', x: 0, y: 0.16 },
  { id: 'zero', label: 'Zero Gravity', x: 0, y: 0 },
  { id: 'jupiter', label: 'Jupiter', x: 0, y: 2.5 },
];

const presetBtn =
  'rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50';

export default function EnvironmentControls({ gravityX, gravityY, onGravityChange, onPreset }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Environment Controls
      </h2>

      <section className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
        <label className="block">
          <span className="mb-1 flex justify-between text-xs text-slate-600">
            <span>Gravity X</span>
            <span className="font-mono font-medium text-slate-800">{gravityX.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.01}
            value={gravityX}
            onChange={(e) => onGravityChange(Number(e.target.value), gravityY)}
            className="h-1.5 w-full cursor-pointer accent-blue-500"
          />
        </label>

        <label className="block">
          <span className="mb-1 flex justify-between text-xs text-slate-600">
            <span>Gravity Y</span>
            <span className="font-mono font-medium text-slate-800">{gravityY.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={-2}
            max={3}
            step={0.01}
            value={gravityY}
            onChange={(e) => onGravityChange(gravityX, Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-blue-500"
          />
        </label>
      </section>

      <section className="grid grid-cols-2 gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={presetBtn}
            onClick={() => onPreset(p.x, p.y)}
          >
            {p.label}
          </button>
        ))}
      </section>
    </section>
  );
}
