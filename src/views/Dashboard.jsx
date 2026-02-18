import { calcPercent, calcRatio, formatDate, getColorForPercent } from '../utils/calculations';
import { generateInsights, getGreeting } from '../utils/summary';
import { TrendingUp, TrendingDown, Minus, CheckCircle2 } from 'lucide-react';

function ValueCard({ label, color, percent, value, unit, refMin, refMax, delay }) {
  const barGradient = percent < 0
    ? 'linear-gradient(90deg, #FF3B30, #FF6961)'
    : percent <= 100
      ? 'linear-gradient(90deg, #34C759, #30D158)'
      : 'linear-gradient(90deg, #FF9500, #FFB340)';

  const clampedWidth = Math.max(0, Math.min(percent, 100));

  return (
    <div
      className="card animate-card"
      style={{ animationDelay: `${delay}s`, opacity: 0, position: 'relative', overflow: 'hidden' }}
    >
      {/* Color accent top bar */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
        background: color, borderRadius: '16px 16px 0 0',
      }} />

      <div style={{ paddingTop: '4px' }}>
        {/* Label */}
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {label}
        </span>

        {/* Big percent */}
        <div style={{ marginTop: '8px', marginBottom: '12px' }}>
          <span className="percent-value" style={{ color: getColorForPercent(percent) }}>
            {percent.toFixed(1)}%
          </span>
        </div>

        {/* Bar */}
        <div className="percent-bar-track">
          <div
            className="percent-bar-fill"
            style={{ width: `${clampedWidth}%`, background: barGradient }}
          />
        </div>

        {/* Raw value */}
        <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', color: '#8E8E93' }}>{value} {unit}</span>
          <span style={{ fontSize: '11px', color: '#AEAEB2' }}>{refMin} – {refMax}</span>
        </div>
      </div>
    </div>
  );
}

function TrendIcon({ direction, color }) {
  const props = { size: 16, color, strokeWidth: 2.2 };
  if (direction === 'up') return <TrendingUp {...props} />;
  if (direction === 'down') return <TrendingDown {...props} />;
  if (direction === 'stable') return <Minus {...props} />;
  return null;
}

function InsightRow({ text, statusColor, direction, isLast }) {
  return (
    <>
      <div style={{
        display: 'flex', alignItems: 'center', padding: '12px 0',
      }}>
        {/* Status dot */}
        <div style={{
          width: '8px', height: '8px', borderRadius: '50%',
          background: statusColor, flexShrink: 0,
        }} />
        {/* Text */}
        <span style={{ flex: 1, fontSize: '15px', color: '#1C1C1E', marginLeft: '12px' }}>
          {text}
        </span>
        {/* Trend icon */}
        {direction && (
          <TrendIcon direction={direction} color={statusColor} />
        )}
      </div>
      {!isLast && (
        <div style={{ height: '0.5px', background: 'rgba(0, 0, 0, 0.06)', marginLeft: '20px' }} />
      )}
    </>
  );
}

export default function Dashboard({ entries, userName }) {
  if (entries.length === 0) {
    const greeting = getGreeting(userName);
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70dvh', padding: '32px' }}>
        <div className="animate-scale" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>🦋</div>
          <h2 style={{ fontSize: '22px', fontWeight: 600, color: '#1C1C1E', marginBottom: '8px' }}>
            {greeting}
          </h2>
          <p style={{ fontSize: '15px', color: '#8E8E93', lineHeight: 1.5 }}>
            Noch keine Einträge vorhanden.<br />
            Füge deinen ersten Blutwert hinzu.
          </p>
        </div>
      </div>
    );
  }

  const last = entries[entries.length - 1];
  const ft3p = calcPercent(last.ft3.value, last.ft3.refMin, last.ft3.refMax);
  const ft4p = calcPercent(last.ft4.value, last.ft4.refMin, last.ft4.refMax);
  const tshp = calcPercent(last.tsh.value, last.tsh.refMin, last.tsh.refMax);
  const ratio = calcRatio(ft3p, ft4p);
  const ratioColor = ratio !== null && ratio >= 0.8 && ratio <= 1.0 ? '#34C759' : '#FF9500';
  const greeting = getGreeting(userName);
  const result = generateInsights(entries);

  return (
    <div style={{ padding: '8px 20px 0' }}>
      {/* Large Title + Greeting */}
      <div className="animate-fade" style={{ paddingTop: '16px', paddingBottom: '4px' }}>
        <h1 style={{ fontSize: '34px', fontWeight: 700, color: '#1C1C1E', letterSpacing: '-0.5px', lineHeight: 1.1 }}>
          Meine Schilddrüse
        </h1>
        <p style={{ fontSize: '15px', color: '#8E8E93', marginTop: '6px' }}>
          {greeting}
        </p>
      </div>

      {/* Zusammenfassung Card — Apple Health Highlights Style */}
      {result && (
        <>
          <div style={{ marginTop: '20px', marginBottom: '8px', paddingLeft: '4px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Zusammenfassung
            </span>
          </div>
          <div
            className="card-static animate-card"
            style={{ padding: '4px 16px', animationDelay: '0.03s', opacity: 0 }}
          >
            {result.insights.map((insight, idx) => (
              <InsightRow
                key={insight.label}
                text={insight.text}
                statusColor={insight.statusColor}
                direction={insight.direction}
                isLast={!result.allOk && idx === result.insights.length - 1}
              />
            ))}

            {/* All-ok footer row */}
            {result.allOk && (
              <>
                <div style={{ height: '0.5px', background: 'rgba(0, 0, 0, 0.06)', marginLeft: '20px' }} />
                <div style={{
                  display: 'flex', alignItems: 'center', padding: '12px 0',
                }}>
                  <CheckCircle2 size={18} color="#34C759" strokeWidth={2.2} style={{ flexShrink: 0 }} />
                  <span style={{ flex: 1, fontSize: '15px', fontWeight: 600, color: '#34C759', marginLeft: '10px' }}>
                    Alle Werte im Referenzbereich
                  </span>
                </div>
              </>
            )}

            {/* Not-ok footer */}
            {!result.allOk && (() => {
              const outside = [];
              if (ft3p < 0 || ft3p > 100) outside.push('FT3');
              if (ft4p < 0 || ft4p > 100) outside.push('FT4');
              if (tshp < 0 || tshp > 100) outside.push('TSH');
              const joined = outside.join(' und ');
              return (
                <>
                  <div style={{ height: '0.5px', background: 'rgba(0, 0, 0, 0.06)', marginLeft: '20px' }} />
                  <div style={{
                    display: 'flex', alignItems: 'center', padding: '12px 0',
                  }}>
                    <div style={{
                      width: '18px', height: '18px', borderRadius: '50%',
                      background: '#FF9500', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <span style={{ color: '#fff', fontSize: '12px', fontWeight: 700, lineHeight: 1 }}>!</span>
                    </div>
                    <span style={{ flex: 1, fontSize: '15px', fontWeight: 600, color: '#FF9500', marginLeft: '10px' }}>
                      {joined} außerhalb des Referenzbereichs
                    </span>
                  </div>
                </>
              );
            })()}
          </div>
        </>
      )}

      {/* Letzte Messung Datum */}
      <p style={{ fontSize: '13px', color: '#AEAEB2', marginTop: '16px', paddingLeft: '4px' }}>
        Letzte Messung: {formatDate(last.date)}
      </p>

      {/* Value Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
        <ValueCard
          label="FT3" color="#AF52DE" percent={ft3p}
          value={last.ft3.value} unit="pg/ml"
          refMin={last.ft3.refMin} refMax={last.ft3.refMax}
          delay={0.08}
        />
        <ValueCard
          label="FT4" color="#5AC8FA" percent={ft4p}
          value={last.ft4.value} unit="ng/dl"
          refMin={last.ft4.refMin} refMax={last.ft4.refMax}
          delay={0.13}
        />
        <ValueCard
          label="TSH" color="#5856D6" percent={tshp}
          value={last.tsh.value} unit="mIU/l"
          refMin={last.tsh.refMin} refMax={last.tsh.refMax}
          delay={0.18}
        />
      </div>

      {/* FT3/FT4 Ratio Card */}
      <div
        className="card animate-card"
        style={{ marginTop: '12px', animationDelay: '0.23s', opacity: 0 }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '17px', fontWeight: 600, color: '#1C1C1E' }}>FT3/FT4 Verhältnis</span>
            <p style={{ fontSize: '13px', color: '#8E8E93', marginTop: '2px' }}>Ideal: 0,8 – 1,0</p>
          </div>
          {/* Gauge circle */}
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `conic-gradient(${ratioColor} ${ratio !== null ? Math.min(ratio / 1.5 * 100, 100) : 0}%, #F2F2F7 0%)`,
            position: 'relative',
          }}>
            <div style={{
              width: '52px', height: '52px', borderRadius: '50%',
              background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ fontSize: '17px', fontWeight: 700, color: ratioColor, fontFeatureSettings: "'tnum'" }}>
                {ratio !== null ? ratio.toFixed(2) : '–'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Medication & Note */}
      {(last.medication || last.note) && (
        <div
          className="card animate-card"
          style={{ marginTop: '12px', animationDelay: '0.28s', opacity: 0 }}
        >
          {last.medication && (
            <div style={{ marginBottom: last.note ? '12px' : 0 }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Medikament
              </span>
              <p style={{ fontSize: '15px', color: '#1C1C1E', marginTop: '4px' }}>{last.medication}</p>
            </div>
          )}
          {last.medication && last.note && (
            <div style={{ height: '0.5px', background: 'rgba(60, 60, 67, 0.1)', margin: '0 -20px', padding: '0 20px' }}>
              <div style={{ height: '0.5px', background: 'rgba(60, 60, 67, 0.1)' }} />
            </div>
          )}
          {last.note && (
            <div style={{ marginTop: last.medication ? '12px' : 0 }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Notiz
              </span>
              <p style={{ fontSize: '15px', color: '#1C1C1E', marginTop: '4px' }}>{last.note}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
