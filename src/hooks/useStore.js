import { useState, useCallback } from 'react';

const STORAGE_KEY = 'schilddruesen-tracker';

const DEFAULT_REFS = {
  ft3: { refMin: 2.0, refMax: 4.4 },
  ft4: { refMin: 0.93, refMax: 1.7 },
  tsh: { refMin: 0.27, refMax: 4.2 },
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { entries: [], defaultRefs: DEFAULT_REFS, userName: '' };
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function useStore() {
  const [state, setState] = useState(loadState);

  const addEntry = useCallback((entry) => {
    setState((prev) => {
      const next = {
        ...prev,
        entries: [...prev.entries, { ...entry, id: crypto.randomUUID() }],
      };
      saveState(next);
      return next;
    });
  }, []);

  const deleteEntry = useCallback((id) => {
    setState((prev) => {
      const next = { ...prev, entries: prev.entries.filter((e) => e.id !== id) };
      saveState(next);
      return next;
    });
  }, []);

  const updateDefaultRefs = useCallback((refs) => {
    setState((prev) => {
      const next = { ...prev, defaultRefs: refs };
      saveState(next);
      return next;
    });
  }, []);

  const importEntries = useCallback((entries) => {
    setState((prev) => {
      const next = { ...prev, entries };
      saveState(next);
      return next;
    });
  }, []);

  const updateUserName = useCallback((name) => {
    setState((prev) => {
      const next = { ...prev, userName: name };
      saveState(next);
      return next;
    });
  }, []);

  // Letzte Referenzwerte oder Standard
  const getLastRefs = useCallback(() => {
    if (state.entries.length > 0) {
      const sorted = [...state.entries].sort((a, b) => b.date.localeCompare(a.date));
      const last = sorted[0];
      return {
        ft3: { refMin: last.ft3.refMin, refMax: last.ft3.refMax },
        ft4: { refMin: last.ft4.refMin, refMax: last.ft4.refMax },
        tsh: { refMin: last.tsh.refMin, refMax: last.tsh.refMax },
      };
    }
    return state.defaultRefs;
  }, [state.entries, state.defaultRefs]);

  const sortedEntries = [...state.entries].sort((a, b) => a.date.localeCompare(b.date));

  return {
    entries: sortedEntries,
    defaultRefs: state.defaultRefs,
    userName: state.userName || '',
    addEntry,
    deleteEntry,
    updateDefaultRefs,
    importEntries,
    getLastRefs,
    updateUserName,
  };
}
