function Readout({ label, value }) {
  return (
    <p className="flex justify-between text-xs">
      <span className="text-slate-500">{label}</span>
      <span className="font-mono font-medium text-slate-800">{value}</span>
    </p>
  );
}

function Slider({ label, value, min, max, step, unit, onChange }) {
  return (
    <label className="block">
      <span className="mb-1 flex justify-between text-xs text-slate-600">
        <span>{label}</span>
        <span className="font-mono font-medium text-slate-800">
          {Number(value).toFixed(step < 1 ? 2 : 1)}
          {unit ? ` ${unit}` : ''}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer accent-blue-500"
      />
    </label>
  );
}

export default function PropertyPanel({ body, onPropertyChange }) {
  if (!body) {
    return (
      <section className="rounded-xl border border-dashed border-slate-200 bg-slate-50/40 p-4 text-center text-xs text-slate-400">
        Select an object on the canvas to edit its properties.
      </section>
    );
  }

  const isDynamic = !body.isStatic;

  return (
    <section className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Selected Object Properties
      </h2>

      <section className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
        <Readout
          label="Position (x, y)"
          value={`${body.position.x}, ${body.position.y}`}
        />
        <Readout label="Angle (rad)" value={body.angle} />
      </section>

      {isDynamic && (
        <section className="space-y-2 rounded-xl border border-blue-100 bg-blue-50/40 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-500">
            F = ma (educational units)
          </p>
          <Readout label="Mass" value={`${body.mass} units`} />
          <Readout label="Applied force" value={`${body.appliedForce} units`} />
          <Readout label="Acceleration" value={`${body.acceleration} units/s²`} />
          <Readout label="Velocity" value={`${body.velocitySpeed} units/s`} />
          <Readout
            label="Velocity (x, y)"
            value={`${body.velocity.x}, ${body.velocity.y}`}
          />
        </section>
      )}

      <section className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
        {isDynamic && (
          <Slider
            label="Mass"
            value={body.mass}
            min={0.5}
            max={50}
            step={0.5}
            unit="units"
            onChange={(v) => onPropertyChange('mass', v)}
          />
        )}
        <Slider
          label="Friction"
          value={body.friction}
          min={0}
          max={1}
          step={0.01}
          onChange={(v) => onPropertyChange('friction', v)}
        />
        <Slider
          label="Restitution"
          value={body.restitution}
          min={0}
          max={1}
          step={0.01}
          onChange={(v) => onPropertyChange('restitution', v)}
        />
      </section>
    </section>
  );
}
