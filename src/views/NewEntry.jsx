import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const ACCENT_COLORS = {
  FT3: '#AF52DE',
  FT4: '#5AC8FA',
  TSH: '#5856D6',
};

function ValueSection({ label, unit, accentColor, value, onChange, refMin, onRefMinChange, refMax, onRefMaxChange }) {
  return (
    <div
      className="card-static animate-card"
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      {/* Left accent bar */}
      <div style={{
        position: 'absolute', top: 0, bottom: 0, left: 0, width: '4px',
        background: accentColor, borderRadius: '16px 0 0 16px',
      }} />

      <div style={{ paddingLeft: '8px' }}>
        {/* Section header */}
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {label}
        </span>

        {/* Main value input - big */}
        <div style={{ marginTop: '12px', marginBottom: '16px' }}>
          <label className="input-label">Wert ({unit})</label>
          <input
            type="number"
            step="any"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="input-apple"
            placeholder="0.00"
            required
            style={{ fontSize: '22px', fontWeight: 600, padding: '16px' }}
          />
        </div>

        {/* Reference range - smaller, in a row */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1 }}>
            <label className="input-label">Ref. Min</label>
            <input
              type="number"
              step="any"
              value={refMin}
              onChange={(e) => onRefMinChange(e.target.value)}
              className="input-apple"
              required
              style={{ fontSize: '15px' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label className="input-label">Ref. Max</label>
            <input
              type="number"
              step="any"
              value={refMax}
              onChange={(e) => onRefMaxChange(e.target.value)}
              className="input-apple"
              required
              style={{ fontSize: '15px' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewEntry({ addEntry, getLastRefs, onSaved }) {
  const refs = getLastRefs();
  const today = new Date().toISOString().split('T')[0];

  const [date, setDate] = useState(today);
  const [ft3, setFt3] = useState('');
  const [ft3Min, setFt3Min] = useState(String(refs.ft3.refMin));
  const [ft3Max, setFt3Max] = useState(String(refs.ft3.refMax));
  const [ft4, setFt4] = useState('');
  const [ft4Min, setFt4Min] = useState(String(refs.ft4.refMin));
  const [ft4Max, setFt4Max] = useState(String(refs.ft4.refMax));
  const [tsh, setTsh] = useState('');
  const [tshMin, setTshMin] = useState(String(refs.tsh.refMin));
  const [tshMax, setTshMax] = useState(String(refs.tsh.refMax));
  const [medication, setMedication] = useState('');
  const [note, setNote] = useState('');
  const [showOptional, setShowOptional] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    const entry = {
      date,
      ft3: { value: parseFloat(ft3), refMin: parseFloat(ft3Min), refMax: parseFloat(ft3Max) },
      ft4: { value: parseFloat(ft4), refMin: parseFloat(ft4Min), refMax: parseFloat(ft4Max) },
      tsh: { value: parseFloat(tsh), refMin: parseFloat(tshMin), refMax: parseFloat(tshMax) },
      medication: medication.trim() || undefined,
      note: note.trim() || undefined,
    };

    addEntry(entry);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onSaved();
    }, 1200);
  };

  if (saved) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70dvh', padding: '32px' }}>
        <div className="animate-scale" style={{ textAlign: 'center' }}>
          <div style={{
            width: '72px', height: '72px', borderRadius: '50%',
            background: 'rgba(52, 199, 89, 0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
          }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#34C759" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 600, color: '#1C1C1E' }}>Gespeichert</h2>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '8px 20px 0' }}>
      {/* Large Title */}
      <div className="animate-fade" style={{ paddingTop: '16px', paddingBottom: '4px' }}>
        <h1 style={{ fontSize: '34px', fontWeight: 700, color: '#1C1C1E', letterSpacing: '-0.5px', lineHeight: 1.1 }}>
          Neuer Eintrag
        </h1>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Date */}
        <div className="card-static animate-card" style={{ marginTop: '20px', animationDelay: '0.05s', opacity: 0 }}>
          <label className="input-label">Datum</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input-apple"
            required
          />
        </div>

        {/* Value Sections */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
          <ValueSection
            label="FT3" unit="pg/ml" accentColor={ACCENT_COLORS.FT3}
            value={ft3} onChange={setFt3}
            refMin={ft3Min} onRefMinChange={setFt3Min}
            refMax={ft3Max} onRefMaxChange={setFt3Max}
          />
          <ValueSection
            label="FT4" unit="ng/dl" accentColor={ACCENT_COLORS.FT4}
            value={ft4} onChange={setFt4}
            refMin={ft4Min} onRefMinChange={setFt4Min}
            refMax={ft4Max} onRefMaxChange={setFt4Max}
          />
          <ValueSection
            label="TSH" unit="mIU/l" accentColor={ACCENT_COLORS.TSH}
            value={tsh} onChange={setTsh}
            refMin={tshMin} onRefMinChange={setTshMin}
            refMax={tshMax} onRefMaxChange={setTshMax}
          />
        </div>

        {/* Optional fields toggle */}
        <button
          type="button"
          onClick={() => setShowOptional(!showOptional)}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
            width: '100%', padding: '14px', marginTop: '16px',
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: '15px', fontWeight: 600, color: '#007AFF',
            fontFamily: 'inherit',
          }}
        >
          {showOptional ? 'Weniger anzeigen' : 'Mehr hinzufügen'}
          {showOptional ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {/* Optional fields */}
        {showOptional && (
          <div
            className="card-static animate-fade"
            style={{ marginTop: '4px' }}
          >
            <div style={{ marginBottom: '16px' }}>
              <label className="input-label">Medikament</label>
              <input
                type="text"
                value={medication}
                onChange={(e) => setMedication(e.target.value)}
                className="input-apple"
                placeholder="z.B. L-Thyroxin 50µg"
              />
            </div>
            <div>
              <label className="input-label">Notiz</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className="input-apple"
                placeholder="Freitext..."
                style={{ resize: 'none' }}
              />
            </div>
          </div>
        )}

        {/* Submit */}
        <div style={{ marginTop: '24px' }}>
          <button type="submit" className="btn-primary">
            Speichern
          </button>
        </div>
      </form>
    </div>
  );
}
