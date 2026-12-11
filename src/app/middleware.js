export const STORAGE_KEY = 'sams_redux_state_v1';

// In-memory ring buffer so UI can also inspect recent Redux actions logged by middleware
const actionHistory = [];
export const getActionHistory = () => [...actionHistory];

// 1. Action Logger & Performance Monitoring Middleware
export const actionLoggerMiddleware = (storeAPI) => (next) => (action) => {
  const start = performance.now();
  const result = next(action);
  const durationMs = (performance.now() - start).toFixed(2);

  const entry = {
    timestamp: new Date().toLocaleTimeString(),
    type: action.type,
    durationMs,
  };

  actionHistory.unshift(entry);
  if (actionHistory.length > 40) {
    actionHistory.pop();
  }

  if (process.env.NODE_ENV !== 'test') {
    // eslint-disable-next-line no-console
    console.log(`[Redux Middleware] ${entry.timestamp} | ${action.type} (${durationMs}ms)`);
  }

  return result;
};

// 2. State Persistence Middleware (preserves students, attendance, subjects, filters across refreshes)
export const localStoragePersistenceMiddleware = (storeAPI) => (next) => (action) => {
  const result = next(action);
  try {
    const state = storeAPI.getState();
    const serializableState = {
      students: {
        items: state.students.items,
        status: 'idle',
        error: null,
      },
      attendance: {
        records: state.attendance.records,
        syncStatus: 'idle',
        lastSyncedAt: state.attendance.lastSyncedAt,
        error: null,
        duplicateWarning: null,
      },
      subjects: state.subjects,
      filters: state.filters,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializableState));
  } catch (err) {
    // Ignore storage quota / SSR errors
  }
  return result;
};

export function loadPersistedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    return JSON.parse(raw);
  } catch (err) {
    return undefined;
  }
}
