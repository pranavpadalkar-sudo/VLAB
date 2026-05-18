import { memo, useState } from 'react';
import LiveStats from './LiveStats.jsx';
import {
  AccelerationChart,
  EnergyChart,
  PositionXChart,
  PositionYChart,
  VelocityChart,
} from './GraphCard.jsx';

function AnalyticsDashboard({ chartHistory, liveStats, frameCount, onClose }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <aside
      className="pointer-events-auto flex max-h-[calc(100vh-5rem)] flex-col overflow-hidden rounded-[20px] border border-slate-200/80 bg-white/95 shadow-[0_12px_40px_rgba(15,23,42,0.12)] backdrop-blur-md"
      style={{
        resize: 'horizontal',
        width: 400,
        minWidth: 320,
        maxWidth: 'min(48vw, 520px)',
      }}
    >
      <header className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">Physics Analytics</h2>
          <p className="text-[10px] text-slate-500">
            {frameCount} samples · updates ~12 Hz
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
            aria-expanded={expanded}
          >
            {expanded ? 'Collapse' : 'Expand'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
            aria-label="Hide analytics"
          >
            Hide
          </button>
        </div>
      </header>

      {expanded && (
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <section className="mb-4">
            <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Live metrics
            </h3>
            <LiveStats stats={liveStats} />
          </section>

          <section className="grid grid-cols-1 gap-3">
            <PositionXChart data={chartHistory} />
            <PositionYChart data={chartHistory} />
            <VelocityChart data={chartHistory} />
            <AccelerationChart data={chartHistory} />
            <EnergyChart data={chartHistory} />
          </section>
        </div>
      )}
    </aside>
  );
}

export default memo(AnalyticsDashboard);
