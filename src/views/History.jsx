import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, ReferenceArea,
} from 'recharts';
import { calcPercent, calcRatio, formatDate, formatDateShort, getColorForPercent } from '../utils/calculations';
import { Trash2 } from 'lucide-react';

const CHART_MIN = -15;
const CHART_MAX = 115;

function clamp(val) {
  return Math.max(CHART_MIN, Math.min(CHART_MAX, val));
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: 'rgba(255, 255, 255, 0.88)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: '12px',
        padding: '12px 14px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.12), 0 0 0 0.5px rgba(0,0,0,0.06)',
        fontSize: '13px',
      }}
    >
      <p style={{ fontWeight: 600, color: '#1C1C1E', marginBottom: '6px' }}>{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color, lineHeight: 1.6 }}>
          {p.name}: {p.payload[`${p.dataKey}_real`].toFixed(1)}%
        </p>
      ))}
    </div>
  );
}

export default function History({ entries, deleteEntry }) {
  if (entries.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70dvh', padding: '32px' }}>
        <p style={{ fontSize: '15px', color: '#8E8E93' }}>Noch keine Daten für den Verlauf.</p>
      </div>
    );
  }

  const chartData = entries.map((e) => {
    const ft3 = calcPercent(e.ft3.value, e.ft3.refMin, e.ft3.refMax);
    const ft4 = calcPercent(e.ft4.value, e.ft4.refMin, e.ft4.refMax);
    const tsh = calcPercent(e.tsh.value, e.tsh.refMin, e.tsh.refMax);
    return {
      date: formatDateShort(e.date),
      fullDate: e.date,
      // Clamped values for rendering (lines stay inside chart)
      FT3: clamp(ft3),
      FT4: clamp(ft4),
      TSH: clamp(tsh),
      // Real values for tooltip display
      FT3_real: ft3,
      FT4_real: ft4,
      TSH_real: tsh,
    };
  });

  return (
    <div style={{ padding: '8px 20px 0' }}>
      {/* Large Title */}
      <div className="animate-fade" style={{ paddingTop: '16px', paddingBottom: '4px' }}>
        <h1 style={{ fontSize: '34px', fontWeight: 700, color: '#1C1C1E', letterSpacing: '-0.5px', lineHeight: 1.1 }}>
          Verlauf
        </h1>
      </div>

      {/* Chart */}
      <div
        className="card-static animate-card"
        style={{ marginTop: '16px', padding: '16px', animationDelay: '0.05s', opacity: 0 }}
      >
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Prozentwerte im Referenzbereich
        </span>
        <div style={{ marginTop: '12px', overflow: 'hidden', borderRadius: '8px' }}>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
              <defs>
                <clipPath id="chart-clip">
                  <rect x="0" y="0" width="100%" height="100%" />
                </clipPath>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(60, 60, 67, 0.06)" />
              {/* Farbige Referenz-Zonen */}
              <ReferenceArea y1={CHART_MIN} y2={0} fill="#FF3B30" fillOpacity={0.06} />
              <ReferenceArea y1={0} y2={100} fill="#34C759" fillOpacity={0.06} />
              <ReferenceArea y1={100} y2={CHART_MAX} fill="#FF9500" fillOpacity={0.06} />
              <ReferenceLine y={0} stroke="#FF3B30" strokeDasharray="6 4" strokeWidth={1} strokeOpacity={0.25} />
              <ReferenceLine y={100} stroke="#FF3B30" strokeDasharray="6 4" strokeWidth={1} strokeOpacity={0.25} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: '#8E8E93' }}
                tickLine={false}
                axisLine={{ stroke: 'rgba(60, 60, 67, 0.1)' }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#8E8E93' }}
                tickLine={false}
                axisLine={false}
                domain={[CHART_MIN, CHART_MAX]}
                tickFormatter={(v) => `${v}%`}
                ticks={[0, 50, 100]}
                width={40}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone" dataKey="FT3" stroke="#AF52DE" strokeWidth={2.5}
                dot={{ r: 3, fill: '#AF52DE', strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#AF52DE', strokeWidth: 2, stroke: '#fff' }}
                name="FT3"
                isAnimationActive={false}
              />
              <Line
                type="monotone" dataKey="FT4" stroke="#5AC8FA" strokeWidth={2.5}
                dot={{ r: 3, fill: '#5AC8FA', strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#5AC8FA', strokeWidth: 2, stroke: '#fff' }}
                name="FT4"
                isAnimationActive={false}
              />
              <Line
                type="monotone" dataKey="TSH" stroke="#5856D6" strokeWidth={2.5}
                dot={{ r: 3, fill: '#5856D6', strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#5856D6', strokeWidth: 2, stroke: '#fff' }}
                name="TSH"
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '12px' }}>
          {[
            { color: '#AF52DE', label: 'FT3' },
            { color: '#5AC8FA', label: 'FT4' },
            { color: '#5856D6', label: 'TSH' },
          ].map(({ color, label }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }} />
              <span style={{ fontSize: '12px', color: '#8E8E93', fontWeight: 500 }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Section Header */}
      <div style={{ marginTop: '28px', marginBottom: '8px', paddingLeft: '4px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Alle Einträge
        </span>
      </div>

      {/* Entry List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {[...entries].reverse().map((entry, idx) => {
          const ft3p = calcPercent(entry.ft3.value, entry.ft3.refMin, entry.ft3.refMax);
          const ft4p = calcPercent(entry.ft4.value, entry.ft4.refMin, entry.ft4.refMax);
          const tshp = calcPercent(entry.tsh.value, entry.tsh.refMin, entry.tsh.refMax);
          const ratio = calcRatio(ft3p, ft4p);

          return (
            <div
              key={entry.id}
              className="card animate-card"
              style={{ animationDelay: `${0.1 + idx * 0.05}s`, opacity: 0, padding: '16px 20px' }}
            >
              {/* Header row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                <div>
                  <span style={{ fontSize: '17px', fontWeight: 600, color: '#1C1C1E' }}>
                    {formatDate(entry.date)}
                  </span>
                  {entry.medication && (
                    <p style={{ fontSize: '13px', color: '#8E8E93', marginTop: '2px' }}>
                      {entry.medication}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => {
                    if (window.confirm('Eintrag wirklich löschen?')) {
                      deleteEntry(entry.id);
                    }
                  }}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    padding: '4px', color: '#C7C7CC', transition: 'color 0.2s ease',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#FF3B30'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#C7C7CC'}
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {/* Values grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                {[
                  { label: 'FT3', percent: ft3p, value: entry.ft3.value, unit: 'pg/ml', refMin: entry.ft3.refMin, refMax: entry.ft3.refMax },
                  { label: 'FT4', percent: ft4p, value: entry.ft4.value, unit: 'ng/dl', refMin: entry.ft4.refMin, refMax: entry.ft4.refMax },
                  { label: 'TSH', percent: tshp, value: entry.tsh.value, unit: 'mIU/l', refMin: entry.tsh.refMin, refMax: entry.tsh.refMax },
                ].map(({ label, percent, value, unit, refMin, refMax }) => (
                  <div
                    key={label}
                    style={{
                      textAlign: 'center', padding: '10px 8px',
                      background: '#F9F9FB', borderRadius: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginBottom: '4px' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: getColorForPercent(percent) }} />
                      <span style={{ fontSize: '11px', color: '#8E8E93', fontWeight: 500 }}>{label}</span>
                    </div>
                    <span style={{ fontSize: '17px', fontWeight: 700, color: getColorForPercent(percent), fontFeatureSettings: "'tnum'" }}>
                      {percent.toFixed(1)}%
                    </span>
                    <div style={{ fontSize: '11px', color: '#AEAEB2', marginTop: '2px' }}>
                      {value} {unit}
                    </div>
                    <div style={{ fontSize: '10px', color: '#C7C7CC', marginTop: '1px' }}>
                      ({refMin}–{refMax})
                    </div>
                  </div>
                ))}
              </div>

              {/* Ratio */}
              {ratio !== null && (
                <div style={{ textAlign: 'center', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid rgba(60, 60, 67, 0.06)' }}>
                  <span style={{ fontSize: '12px', color: '#8E8E93' }}>FT3/FT4: </span>
                  <span
                    style={{
                      fontSize: '13px', fontWeight: 600,
                      color: ratio >= 0.8 && ratio <= 1.0 ? '#34C759' : '#FF9500',
                    }}
                  >
                    {ratio.toFixed(2)}
                  </span>
                </div>
              )}

              {/* Note */}
              {entry.note && (
                <p style={{ fontSize: '13px', color: '#8E8E93', marginTop: '8px', fontStyle: 'italic' }}>
                  {entry.note}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
