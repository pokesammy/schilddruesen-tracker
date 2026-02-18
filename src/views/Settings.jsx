import { useState } from 'react';
import { entriesToCsv } from '../utils/calculations';
import { exportPdf } from '../utils/exportPdf';
import { ChevronRight, FileText, FileDown, Info, User } from 'lucide-react';

function SettingsRow({ icon: Icon, iconBg, label, detail, onClick, isLast }) {
  return (
    <>
      <button
        onClick={onClick}
        style={{
          display: 'flex', alignItems: 'center', width: '100%',
          padding: '12px 16px', background: 'none', border: 'none',
          cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
          transition: 'background 0.15s ease',
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = '#F9F9FB'}
        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
      >
        {/* Icon badge */}
        <div style={{
          width: '30px', height: '30px', borderRadius: '7px',
          background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginRight: '14px', flexShrink: 0,
        }}>
          <Icon size={16} color="#FFFFFF" />
        </div>
        <span style={{ flex: 1, fontSize: '17px', color: '#1C1C1E' }}>{label}</span>
        {detail && <span style={{ fontSize: '15px', color: '#8E8E93', marginRight: '6px' }}>{detail}</span>}
        <ChevronRight size={16} color="#C7C7CC" />
      </button>
      {!isLast && (
        <div style={{ height: '0.5px', background: 'rgba(60, 60, 67, 0.12)', marginLeft: '60px' }} />
      )}
    </>
  );
}

function RefGroup({ label, unit, refMin, refMax, onMinChange, onMaxChange }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <span style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {label} ({unit})
      </span>
      <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
        <div style={{ flex: 1 }}>
          <label className="input-label">Untergrenze</label>
          <input
            type="number"
            step="any"
            value={refMin}
            onChange={(e) => onMinChange(e.target.value)}
            className="input-apple"
          />
        </div>
        <div style={{ flex: 1 }}>
          <label className="input-label">Obergrenze</label>
          <input
            type="number"
            step="any"
            value={refMax}
            onChange={(e) => onMaxChange(e.target.value)}
            className="input-apple"
          />
        </div>
      </div>
    </div>
  );
}

export default function Settings({ entries, defaultRefs, updateDefaultRefs, userName, updateUserName }) {
  const [ft3Min, setFt3Min] = useState(String(defaultRefs.ft3.refMin));
  const [ft3Max, setFt3Max] = useState(String(defaultRefs.ft3.refMax));
  const [ft4Min, setFt4Min] = useState(String(defaultRefs.ft4.refMin));
  const [ft4Max, setFt4Max] = useState(String(defaultRefs.ft4.refMax));
  const [tshMin, setTshMin] = useState(String(defaultRefs.tsh.refMin));
  const [tshMax, setTshMax] = useState(String(defaultRefs.tsh.refMax));
  const [refsSaved, setRefsSaved] = useState(false);

  const saveRefs = () => {
    updateDefaultRefs({
      ft3: { refMin: parseFloat(ft3Min), refMax: parseFloat(ft3Max) },
      ft4: { refMin: parseFloat(ft4Min), refMax: parseFloat(ft4Max) },
      tsh: { refMin: parseFloat(tshMin), refMax: parseFloat(tshMax) },
    });
    setRefsSaved(true);
    setTimeout(() => setRefsSaved(false), 2000);
  };

  const exportCsv = () => {
    if (entries.length === 0) {
      alert('Keine Einträge zum Exportieren.');
      return;
    }
    const csv = entriesToCsv(entries);
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schilddruesen-tracker-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    if (entries.length === 0) {
      alert('Keine Einträge zum Exportieren.');
      return;
    }
    exportPdf(entries);
  };

  return (
    <div style={{ padding: '8px 20px 0' }}>
      {/* Large Title */}
      <div className="animate-fade" style={{ paddingTop: '16px', paddingBottom: '4px' }}>
        <h1 style={{ fontSize: '34px', fontWeight: 700, color: '#1C1C1E', letterSpacing: '-0.5px', lineHeight: 1.1 }}>
          Einstellungen
        </h1>
      </div>

      {/* Name Section */}
      <div style={{ marginTop: '24px', marginBottom: '8px', paddingLeft: '4px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Profil
        </span>
      </div>
      <div
        className="card-static animate-card"
        style={{ padding: 0, overflow: 'hidden', animationDelay: '0.03s', opacity: 0 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px' }}>
          <div style={{
            width: '30px', height: '30px', borderRadius: '7px',
            background: '#007AFF', display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginRight: '14px', flexShrink: 0,
          }}>
            <User size={16} color="#FFFFFF" />
          </div>
          <input
            type="text"
            value={userName}
            onChange={(e) => updateUserName(e.target.value)}
            placeholder="Dein Name"
            style={{
              flex: 1, fontSize: '17px', color: '#1C1C1E',
              background: 'transparent', border: 'none', outline: 'none',
              fontFamily: 'inherit',
            }}
          />
        </div>
      </div>

      {/* Reference Values Section */}
      <div style={{ marginTop: '28px', marginBottom: '8px', paddingLeft: '4px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Standard-Referenzwerte
        </span>
      </div>
      <div
        className="card-static animate-card"
        style={{ animationDelay: '0.05s', opacity: 0 }}
      >
        <p style={{ fontSize: '13px', color: '#8E8E93', marginBottom: '20px', lineHeight: 1.5 }}>
          Vorschlag für neue Einträge, wenn keine vorherigen existieren.
        </p>
        <RefGroup
          label="FT3" unit="pg/ml"
          refMin={ft3Min} refMax={ft3Max}
          onMinChange={setFt3Min} onMaxChange={setFt3Max}
        />
        <RefGroup
          label="FT4" unit="ng/dl"
          refMin={ft4Min} refMax={ft4Max}
          onMinChange={setFt4Min} onMaxChange={setFt4Max}
        />
        <RefGroup
          label="TSH" unit="mIU/l"
          refMin={tshMin} refMax={tshMax}
          onMinChange={setTshMin} onMaxChange={setTshMax}
        />
        <button
          onClick={saveRefs}
          className={refsSaved ? '' : 'btn-primary'}
          style={refsSaved ? {
            width: '100%', padding: '16px 32px', borderRadius: '14px',
            fontSize: '17px', fontWeight: 600, border: 'none', cursor: 'pointer',
            background: '#34C759', color: 'white', fontFamily: 'inherit',
            transition: 'all 0.2s ease',
          } : undefined}
        >
          {refsSaved ? 'Gespeichert' : 'Referenzwerte sichern'}
        </button>
      </div>

      {/* Export Section */}
      <div style={{ marginTop: '28px', marginBottom: '8px', paddingLeft: '4px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Daten exportieren
        </span>
      </div>
      <div
        className="card-static animate-card"
        style={{ padding: 0, overflow: 'hidden', animationDelay: '0.1s', opacity: 0 }}
      >
        <SettingsRow
          icon={FileText} iconBg="#34C759"
          label="Als CSV exportieren"
          onClick={exportCsv}
        />
        <SettingsRow
          icon={FileDown} iconBg="#FF3B30"
          label="Als PDF exportieren"
          onClick={handleExportPdf}
          isLast
        />
      </div>

      {/* Info Section */}
      <div style={{ marginTop: '28px', marginBottom: '8px', paddingLeft: '4px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#8E8E93', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Info
        </span>
      </div>
      <div
        className="card-static animate-card"
        style={{ padding: 0, overflow: 'hidden', animationDelay: '0.15s', opacity: 0 }}
      >
        <SettingsRow
          icon={Info} iconBg="#8E8E93"
          label="Version"
          detail="1.0.0"
          onClick={() => {}}
          isLast
        />
      </div>

      {/* Footer */}
      <div style={{ textAlign: 'center', marginTop: '32px', marginBottom: '16px' }}>
        <p style={{ fontSize: '13px', color: '#AEAEB2' }}>
          Alle Daten werden lokal auf deinem Gerät gespeichert.
        </p>
      </div>
    </div>
  );
}
