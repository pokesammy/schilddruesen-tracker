import { getColorForPercent } from '../utils/calculations';

export default function PercentBar({ label, value, percent, unit, refMin, refMax }) {
  const color = getColorForPercent(percent);
  const clampedWidth = Math.max(0, Math.min(percent, 100));

  // Gradient based on zone
  const gradient = percent < 0
    ? 'linear-gradient(90deg, #FF3B30, #FF6961)'
    : percent <= 100
      ? 'linear-gradient(90deg, #34C759, #30D158)'
      : 'linear-gradient(90deg, #FF9500, #FFB340)';

  return (
    <div style={{ padding: '14px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
        <div>
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {label}
          </span>
          <div style={{ fontSize: '11px', color: '#AEAEB2', marginTop: '2px' }}>
            {value} {unit}
          </div>
        </div>
        <span
          className="percent-value"
          style={{ color }}
        >
          {percent.toFixed(1)}%
        </span>
      </div>

      {/* Bar */}
      <div className="percent-bar-track">
        <div
          className="percent-bar-fill"
          style={{
            width: `${clampedWidth}%`,
            background: gradient,
          }}
        />
      </div>

      {/* Ref range labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
        <span style={{ fontSize: '11px', color: '#AEAEB2' }}>{refMin}</span>
        <span style={{ fontSize: '11px', color: '#AEAEB2' }}>{refMax}</span>
      </div>
    </div>
  );
}
