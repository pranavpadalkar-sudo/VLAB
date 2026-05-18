import { memo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const GRID = { stroke: '#e2e8f0', strokeDasharray: '3 3' };
const AXIS = { tick: { fontSize: 10, fill: '#64748b' }, stroke: '#cbd5e1' };
const TOOLTIP_STYLE = {
  contentStyle: {
    borderRadius: 12,
    border: '1px solid #e2e8f0',
    fontSize: 11,
    boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
  },
};

function GraphCard({ title, children, height = 160 }) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm">
      <h3 className="mb-2 text-xs font-semibold text-slate-700">{title}</h3>
      <div style={{ width: '100%', height }}>{children}</div>
    </article>
  );
}

function LineGraph({ title, data, lines, height, xKey = 't' }) {
  if (!data?.length) {
    return (
      <GraphCard title={title} height={height}>
        <p className="flex h-full items-center justify-center text-xs text-slate-400">No data yet</p>
      </GraphCard>
    );
  }

  return (
    <GraphCard title={title} height={height}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid {...GRID} />
          <XAxis dataKey={xKey} {...AXIS} tickFormatter={(v) => `${v}s`} />
          <YAxis {...AXIS} width={36} />
          <Tooltip {...TOOLTIP_STYLE} />
          {lines.map((line) => (
            <Line
              key={line.key}
              type="monotone"
              dataKey={line.key}
              name={line.name}
              stroke={line.color}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </GraphCard>
  );
}

export const PositionXChart = memo(function PositionXChart({ data }) {
  return (
    <LineGraph
      title="Position X vs Time"
      data={data}
      lines={[{ key: 'position_x', name: 'X', color: '#3b82f6' }]}
    />
  );
});

export const PositionYChart = memo(function PositionYChart({ data }) {
  return (
    <LineGraph
      title="Position Y vs Time"
      data={data}
      lines={[{ key: 'position_y', name: 'Y', color: '#8b5cf6' }]}
    />
  );
});

export const VelocityChart = memo(function VelocityChart({ data }) {
  return (
    <LineGraph
      title="Velocity vs Time"
      data={data}
      lines={[{ key: 'velocity_magnitude', name: '|v|', color: '#0ea5e9' }]}
    />
  );
});

export const AccelerationChart = memo(function AccelerationChart({ data }) {
  return (
    <LineGraph
      title="Acceleration vs Time"
      data={data}
      lines={[{ key: 'acceleration_magnitude', name: '|a|', color: '#f59e0b' }]}
    />
  );
});

export const EnergyChart = memo(function EnergyChart({ data }) {
  return (
    <LineGraph
      title="Kinetic Energy vs Time"
      data={data}
      lines={[{ key: 'kinetic_energy', name: 'KE', color: '#10b981' }]}
    />
  );
});
