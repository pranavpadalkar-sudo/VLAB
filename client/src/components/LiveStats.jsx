function Stat({ label, value, unit }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-3 py-2 shadow-sm">
      <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 font-mono text-sm font-semibold text-slate-800">
        {value}
        {unit ? <span className="ml-0.5 text-xs font-normal text-slate-500">{unit}</span> : null}
      </p>
    </div>
  );
}

export default function LiveStats({ stats }) {
  if (!stats) {
    return (
      <p className="text-center text-xs text-slate-400">Collecting samples…</p>
    );
  }

  return (
    <section className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      <Stat label="Mass" value={stats.mass} unit="units" />
      <Stat label="Velocity" value={stats.velocity} unit="units/s" />
      <Stat label="Acceleration" value={stats.acceleration} unit="units/s²" />
      <Stat label="Force" value={stats.force} unit="units" />
      <Stat label="Momentum" value={stats.momentum} unit="units·units/s" />
      <Stat label="Energy" value={stats.energy} unit="units" />
      <Stat
        label="Position"
        value={`${stats.position.x}, ${stats.position.y}`}
        unit=""
      />
    </section>
  );
}
