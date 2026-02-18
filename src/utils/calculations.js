/**
 * Berechnet den Prozentwert eines Laborwertes innerhalb des Referenzbereichs.
 * 0% = untere Grenze, 100% = obere Grenze
 */
export function calcPercent(value, refMin, refMax) {
  if (refMax === refMin) return 0;
  return ((value - refMin) / (refMax - refMin)) * 100;
}

/**
 * Berechnet das FT3/FT4-Verhältnis basierend auf den Prozentwerten.
 * Ideal: 0.8 – 1.0
 */
export function calcRatio(ft3Percent, ft4Percent) {
  if (ft4Percent === 0) return null;
  return ft3Percent / ft4Percent;
}

/**
 * Gibt eine Farbe basierend auf dem Prozentwert zurück.
 */
export function getColorForPercent(percent) {
  if (percent < 0) return '#FF3B30';     // Apple Red – unter Referenz
  if (percent <= 100) return '#34C759';   // Apple Green – im Referenzbereich
  return '#FF9500';                        // Apple Orange – über Referenz
}

/**
 * Gibt einen Status-Text basierend auf dem Prozentwert zurück.
 */
export function getStatusText(percent) {
  if (percent < 0) return 'Unter Referenz';
  if (percent <= 100) return 'Im Referenzbereich';
  return 'Über Referenz';
}

/**
 * Formatiert ein Datum als deutschen String.
 */
export function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Formatiert ein Datum kurz für Chart-Achsen.
 */
export function formatDateShort(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
  });
}

/**
 * Exportiert Einträge als CSV-String.
 */
export function entriesToCsv(entries) {
  const header = 'Datum;FT3;FT3 Ref Min;FT3 Ref Max;FT3 %;FT4;FT4 Ref Min;FT4 Ref Max;FT4 %;TSH;TSH Ref Min;TSH Ref Max;TSH %;FT3/FT4 Verhältnis;Medikament;Notiz';
  const rows = entries.map((e) => {
    const ft3p = calcPercent(e.ft3.value, e.ft3.refMin, e.ft3.refMax).toFixed(1);
    const ft4p = calcPercent(e.ft4.value, e.ft4.refMin, e.ft4.refMax).toFixed(1);
    const tshp = calcPercent(e.tsh.value, e.tsh.refMin, e.tsh.refMax).toFixed(1);
    const ratio = calcRatio(parseFloat(ft3p), parseFloat(ft4p));
    return [
      e.date,
      e.ft3.value, e.ft3.refMin, e.ft3.refMax, ft3p,
      e.ft4.value, e.ft4.refMin, e.ft4.refMax, ft4p,
      e.tsh.value, e.tsh.refMin, e.tsh.refMax, tshp,
      ratio !== null ? ratio.toFixed(2) : '',
      e.medication || '',
      e.note || '',
    ].join(';');
  });
  return [header, ...rows].join('\n');
}
