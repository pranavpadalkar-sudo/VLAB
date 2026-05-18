import { useState } from 'react';

const applyBtnClass =
  'w-full rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900 shadow-sm transition hover:bg-amber-100';

export default function ForceControls({ armed, bodyMass = 4, onArm, onCancel }) {
  const [forceUnits, setForceUnits] = useState(1000);

  const previewAccel =
    bodyMass > 0 ? (Math.max(0, forceUnits) / bodyMass).toFixed(1) : '—';

  const handleArm = () => {
    onArm(Math.max(0, forceUnits));
  };

  return (
    <section className="mt-4 space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Force
      </h2>

      <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
        <label className="block">
          <span className="mb-1 block text-xs text-slate-600">Force magnitude</span>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              step={1}
              value={forceUnits}
              onChange={(e) => setForceUnits(Number(e.target.value) || 0)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleArm();
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-800 shadow-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
            <span className="shrink-0 text-sm font-medium text-slate-500">units</span>
          </div>
        </label>

        <p className="text-xs text-slate-500">
          Preview: a = F/m ={' '}
          <span className="font-mono font-medium text-slate-700">{previewAccel}</span> units/s²
          <span className="text-slate-400"> (m = {bodyMass} units)</span>
        </p>

        {armed ? (
          <>
            <p className="text-xs font-medium text-amber-800">
              Click outside the object to push it from that direction.
            </p>
            <button type="button" className={applyBtnClass} onClick={onCancel}>
              Cancel
            </button>
          </>
        ) : (
          <button type="button" className={applyBtnClass} onClick={handleArm}>
            Apply Force
          </button>
        )}
      </div>
    </section>
  );
}
