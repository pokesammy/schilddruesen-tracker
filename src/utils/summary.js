import { calcPercent } from './calculations';

/**
 * Erzeugt strukturierte Insight-Zeilen basierend auf den letzten zwei Einträgen.
 * Jede Zeile hat: { label, text, trend, statusColor, trendDirection }
 */
export function generateInsights(entries) {
  if (entries.length === 0) return null;

  const last = entries[entries.length - 1];
  const prev = entries.length >= 2 ? entries[entries.length - 2] : null;

  const ft3p = calcPercent(last.ft3.value, last.ft3.refMin, last.ft3.refMax);
  const ft4p = calcPercent(last.ft4.value, last.ft4.refMin, last.ft4.refMax);
  const tshp = calcPercent(last.tsh.value, last.tsh.refMin, last.tsh.refMax);

  const inRange = (p) => p >= 0 && p <= 100;

  // Status color: green = in range, orange = slightly out, red = far out
  function statusColor(pct) {
    if (pct >= 0 && pct <= 100) return '#34C759';
    if (pct >= -15 && pct <= 115) return '#FF9500';
    return '#FF3B30';
  }

  // Trend analysis
  function analyzeTrend(curr, previous) {
    if (previous === null) return { text: null, direction: null };
    const diff = curr - previous;
    if (Math.abs(diff) < 3) return { text: 'stabil geblieben', direction: 'stable' };
    if (Math.abs(diff) < 15) {
      return diff > 0
        ? { text: 'leicht gestiegen', direction: 'up' }
        : { text: 'leicht gesunken', direction: 'down' };
    }
    return diff > 0
      ? { text: 'deutlich gestiegen', direction: 'up' }
      : { text: 'deutlich gesunken', direction: 'down' };
  }

  const insights = [];

  const values = [
    { label: 'FT3', pct: ft3p, prevPct: prev ? calcPercent(prev.ft3.value, prev.ft3.refMin, prev.ft3.refMax) : null },
    { label: 'FT4', pct: ft4p, prevPct: prev ? calcPercent(prev.ft4.value, prev.ft4.refMin, prev.ft4.refMax) : null },
    { label: 'TSH', pct: tshp, prevPct: prev ? calcPercent(prev.tsh.value, prev.tsh.refMin, prev.tsh.refMax) : null },
  ];

  for (const { label, pct, prevPct } of values) {
    const trend = analyzeTrend(pct, prevPct);
    if (trend.text && trend.direction !== 'stable') {
      insights.push({
        label,
        text: `${label} ist ${trend.text}`,
        statusColor: statusColor(pct),
        direction: trend.direction,
      });
    } else if (trend.text && trend.direction === 'stable') {
      insights.push({
        label,
        text: `${label} ist stabil`,
        statusColor: statusColor(pct),
        direction: 'stable',
      });
    }
  }

  // If no previous entry, show current status per value
  if (!prev) {
    for (const { label, pct } of values) {
      const ok = inRange(pct);
      insights.push({
        label,
        text: ok ? `${label} im Referenzbereich` : `${label} außerhalb des Referenzbereichs`,
        statusColor: statusColor(pct),
        direction: null,
      });
    }
  }

  const allOk = inRange(ft3p) && inRange(ft4p) && inRange(tshp);

  return { insights, allOk };
}

export function getGreeting(userName) {
  const hour = new Date().getHours();
  let greeting;
  if (hour < 12) greeting = 'Guten Morgen';
  else if (hour < 18) greeting = 'Hallo';
  else greeting = 'Guten Abend';
  return userName ? `${greeting}, ${userName}` : greeting;
}
