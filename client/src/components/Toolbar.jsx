const btnClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:shadow';

const btnActiveClass =
  'w-full rounded-xl border border-blue-300 bg-blue-50 px-3 py-2 text-left text-sm font-medium text-blue-800 shadow-sm';

const dangerClass =
  'w-full rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-left text-sm font-medium text-red-700 shadow-sm transition hover:bg-red-100';

function Section({ title, children }) {
  return (
    <section className="space-y-2">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        {title}
      </h2>
      <div className="space-y-1.5">{children}</div>
    </section>
  );
}

const SPAWN_OPTIONS = [
  { id: 'rectangle', label: 'Rectangle' },
  { id: 'circle', label: 'Circle' },
  { id: 'polygon', label: 'Polygon' },
  { id: 'ground', label: 'Ground' },
];

const SPAWN_LABELS = Object.fromEntries(SPAWN_OPTIONS.map((o) => [o.id, o.label]));

export default function Toolbar({
  spawnType = 'rectangle',
  onSelectSpawnType,
  onDeleteSelected,
  onPlay,
  onPause,
  onReset,
  hasSelection,
}) {
  return (
    <aside className="pointer-events-auto flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-5 overflow-y-auto rounded-[18px] border border-slate-200/80 bg-white/85 p-4 shadow-[0_8px_30px_rgba(15,23,42,0.08)] backdrop-blur-md">
      <p className="text-xs text-slate-500">
        Double-click canvas to place a{' '}
        <span className="font-medium text-slate-700">{SPAWN_LABELS[spawnType] ?? 'object'}</span>
      </p>
      <Section title="Spawn Type">
        {SPAWN_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={spawnType === option.id ? btnActiveClass : btnClass}
            onClick={() => onSelectSpawnType(option.id)}
          >
            {option.label}
          </button>
        ))}
        <button
          type="button"
          className={`${dangerClass} disabled:cursor-not-allowed disabled:opacity-40`}
          onClick={onDeleteSelected}
          disabled={!hasSelection}
        >
          Delete Selected Object
        </button>
      </Section>

      <Section title="Simulation Controls">
        <button type="button" className={btnClass} onClick={onPlay}>
          Play
        </button>
        <button type="button" className={btnClass} onClick={onPause}>
          Pause
        </button>
        <button type="button" className={btnClass} onClick={onReset}>
          Reset World
        </button>
      </Section>
    </aside>
  );
}
