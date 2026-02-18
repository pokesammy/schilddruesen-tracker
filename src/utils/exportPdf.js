import { jsPDF } from 'jspdf';
import { calcPercent, calcRatio, formatDate, getStatusText } from './calculations';

export function exportPdf(entries) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentW = pageW - margin * 2;
  let y = margin;

  function checkPageBreak(needed) {
    if (y + needed > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  }

  function drawColorBar(x, barY, width, percent) {
    // Track
    doc.setFillColor(230, 230, 235);
    doc.roundedRect(x, barY, width, 3, 1.5, 1.5, 'F');
    // Fill
    const clampedW = Math.max(0, Math.min(percent / 100, 1)) * width;
    if (percent < 0) {
      doc.setFillColor(255, 59, 48);
    } else if (percent <= 100) {
      doc.setFillColor(52, 199, 89);
    } else {
      doc.setFillColor(255, 149, 0);
    }
    if (clampedW > 0) {
      doc.roundedRect(x, barY, clampedW, 3, 1.5, 1.5, 'F');
    }
  }

  // ===== HEADER =====
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(28, 28, 30);
  doc.text('Schilddrüsen Tracker', margin, y + 7);
  y += 12;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(142, 142, 147);
  doc.text(`Exportiert am ${formatDate(new Date().toISOString())}  ·  ${entries.length} Einträge`, margin, y);
  y += 4;

  // Separator
  doc.setDrawColor(200, 200, 205);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageW - margin, y);
  y += 8;

  // ===== ENTRIES =====
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  sorted.forEach((entry, idx) => {
    const ft3p = calcPercent(entry.ft3.value, entry.ft3.refMin, entry.ft3.refMax);
    const ft4p = calcPercent(entry.ft4.value, entry.ft4.refMin, entry.ft4.refMax);
    const tshp = calcPercent(entry.tsh.value, entry.tsh.refMin, entry.tsh.refMax);
    const ratio = calcRatio(ft3p, ft4p);

    const blockHeight = 52 + (entry.medication ? 6 : 0) + (entry.note ? 6 : 0);
    checkPageBreak(blockHeight);

    // Date header
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(28, 28, 30);
    doc.text(formatDate(entry.date), margin, y);

    // Ratio badge
    if (ratio !== null) {
      const ratioStr = `FT3/FT4: ${ratio.toFixed(2)}`;
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      if (ratio >= 0.8 && ratio <= 1.0) {
        doc.setTextColor(52, 199, 89);
      } else {
        doc.setTextColor(255, 149, 0);
      }
      doc.text(ratioStr, pageW - margin, y, { align: 'right' });
    }
    y += 6;

    // Value rows
    const values = [
      { label: 'FT3', val: entry.ft3.value, unit: 'pg/ml', ref: `${entry.ft3.refMin}–${entry.ft3.refMax}`, pct: ft3p },
      { label: 'FT4', val: entry.ft4.value, unit: 'ng/dl', ref: `${entry.ft4.refMin}–${entry.ft4.refMax}`, pct: ft4p },
      { label: 'TSH', val: entry.tsh.value, unit: 'mIU/l', ref: `${entry.tsh.refMin}–${entry.tsh.refMax}`, pct: tshp },
    ];

    values.forEach(({ label, val, unit, ref, pct }) => {
      // Label
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(142, 142, 147);
      doc.text(label, margin, y);

      // Value
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(28, 28, 30);
      doc.text(`${val} ${unit}`, margin + 14, y);

      // Ref range
      doc.setFontSize(8);
      doc.setTextColor(174, 174, 178);
      doc.text(`(${ref})`, margin + 45, y);

      // Percent
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      if (pct < 0) doc.setTextColor(255, 59, 48);
      else if (pct <= 100) doc.setTextColor(52, 199, 89);
      else doc.setTextColor(255, 149, 0);
      doc.text(`${pct.toFixed(1)}%`, margin + 80, y);

      // Status
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(142, 142, 147);
      doc.text(getStatusText(pct), margin + 95, y);

      // Color bar
      drawColorBar(margin + 115, y - 2.5, contentW - 115, pct);

      y += 7;
    });

    // Medication
    if (entry.medication) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(142, 142, 147);
      doc.text(`Medikament: ${entry.medication}`, margin, y);
      y += 5;
    }

    // Note
    if (entry.note) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(142, 142, 147);
      const noteLines = doc.splitTextToSize(`Notiz: ${entry.note}`, contentW);
      doc.text(noteLines, margin, y);
      y += noteLines.length * 4 + 1;
    }

    // Separator between entries
    if (idx < sorted.length - 1) {
      y += 2;
      doc.setDrawColor(230, 230, 235);
      doc.setLineWidth(0.2);
      doc.line(margin, y, pageW - margin, y);
      y += 6;
    }
  });

  // ===== FOOTER on last page =====
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(174, 174, 178);
  doc.text('Schilddrüsen Tracker · Alle Angaben ohne Gewähr', pageW / 2, pageH - 10, { align: 'center' });

  doc.save(`schilddruesen-tracker-${new Date().toISOString().split('T')[0]}.pdf`);
}
