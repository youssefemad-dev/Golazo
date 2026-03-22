/**
 * StorageService — wraps puter.kv for all data persistence.
 * Provides read, write, and migration logic.
 * Falls back to localStorage if Puter.js is unavailable.
 */

import type { AppData, Goal, Habit } from '../types';

const STORAGE_KEY = 'golazo_app_data';
const CURRENT_VERSION = 2;

/** A clean empty data store */
function emptyAppData(): AppData {
  return {
    version: CURRENT_VERSION,
    goals: [],
    habits: [],
    todos: [],
    activity: [],
    journal: [],
  };
}

/**
 * Migrate persisted data from older formats.
 * Add new migration cases here as the schema evolves.
 */
function migrate(raw: AppData): AppData {
  let data = { ...raw };

  // v1 → v2: ensure all goals have priority, type, status, linkedHabitIds, etc.
  if (data.version < 2) {
    data.goals = (data.goals || []).map((g: Goal) => ({
      ...g,
      linkedHabitIds: g.linkedHabitIds ?? [],
      type: g.type ?? 'outcome' as const,
      priority: g.priority ?? 'medium' as const,
      status: g.status ?? 'active' as const,
      description: g.description ?? '',
      notes: g.notes ?? '',
      tags: g.tags ?? [],
      milestones: (g.milestones || []).map((m, idx) => ({
        ...m,
        order: m.order ?? idx,
        completedAt: m.completedAt,
        dueDate: m.dueDate,
        notes: m.notes,
      })),
    }));
    data.habits = (data.habits || []).map((h: Habit) => ({
      ...h,
      description: h.description ?? '',
      targetDays: h.targetDays ?? [],
      linkedGoalId: h.linkedGoalId,
      icon: h.icon,
      color: h.color,
      longestStreak: h.longestStreak ?? h.streak ?? 0,
      logs: h.logs ?? [],
      archived: h.archived ?? false,
    }));
    data.todos = data.todos || [];
    data.activity = data.activity || [];
    data.journal = data.journal || [];
    data.version = 2;
  }

  return data;
}

/** Wait for puter.js CDN script to finish loading before giving up */
async function getPuter(): Promise<any> {
  return new Promise((resolve) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((window as any).puter) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      resolve((window as any).puter);
      return;
    }
    let attempts = 0;
    const interval = setInterval(() => {
      attempts++;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((window as any).puter) {
        clearInterval(interval);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolve((window as any).puter);
      } else if (attempts > 40) { // 2 seconds timeout max before giving up
        clearInterval(interval);
        resolve(null);
      }
    }, 50);
  });
}

/** Try to load from Puter.js KV storage */
async function loadFromPuter(): Promise<AppData | null> {
  try {
    const puter: any = await getPuter();
    if (!puter || !puter.kv) {
      console.log('[StorageService] Puter.js KV not available after waiting');
      return null;
    }
    const raw = await puter.kv.get(STORAGE_KEY);
    if (!raw) return null;

    let valToParse = raw;
    // Puter KV might return the value directly or wrapped in an object { key, value }
    if (typeof raw === 'object' && raw !== null && 'value' in raw) {
      valToParse = raw.value;
    }

    const parsed: AppData =
      typeof valToParse === 'string' ? JSON.parse(valToParse) : valToParse;

    if (!parsed || typeof parsed !== 'object') {
      console.warn('[StorageService] Puter.js data not an object, resetting.');
      return null;
    }

    // Gracefully handle missing arrays instead of wiping entirely
    if (!Array.isArray(parsed.goals)) parsed.goals = [];
    if (!Array.isArray(parsed.habits)) parsed.habits = [];
    if (!Array.isArray(parsed.todos)) parsed.todos = [];
    if (!Array.isArray(parsed.activity)) parsed.activity = [];
    if (!Array.isArray(parsed.journal)) parsed.journal = [];

    return migrate(parsed);
  } catch (err) {
    console.warn('[StorageService] Puter.js load failed, falling back to localStorage:', err);
    return null;
  }
}

/** Load from localStorage as fallback */
function loadFromLocalStorage(): AppData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: AppData = JSON.parse(raw);

    // Validate top-level shape
    if (!parsed || typeof parsed !== 'object') {
      console.warn('[StorageService] localStorage data not an object, resetting.');
      return null;
    }

    // Gracefully handle missing arrays
    if (!Array.isArray(parsed.goals)) parsed.goals = [];
    if (!Array.isArray(parsed.habits)) parsed.habits = [];
    if (!Array.isArray(parsed.todos)) parsed.todos = [];
    if (!Array.isArray(parsed.activity)) parsed.activity = [];
    if (!Array.isArray(parsed.journal)) parsed.journal = [];

    return migrate(parsed);
  } catch (err) {
    console.error('[StorageService] localStorage load failed:', err);
    return null;
  }
}

/** Load & migrate app data (tries Puter.js first, then localStorage) */
export async function loadAppData(): Promise<AppData> {
  // Try Puter.js first
  const puterData = await loadFromPuter();
  if (puterData && Object.keys(puterData).length > 0) {
    console.log('[StorageService] Loaded data from Puter.js');
    return puterData;
  }

  // Fall back to localStorage
  const localData = loadFromLocalStorage();
  if (localData && Object.keys(localData).length > 0) {
    console.log('[StorageService] Loaded data from localStorage (Puter.js not available)');
    return localData;
  }

  // No data found anywhere
  console.log('[StorageService] No persisted data found – starting fresh');
  return emptyAppData();
}

/** Save to both Puter.js and localStorage */
export async function saveAppData(data: AppData): Promise<void> {
  const serialized = JSON.stringify(data);
  let puterSuccess = false;

  // Try to save to Puter.js
  try {
    const puter: any = await getPuter();
    if (puter && puter.kv) {
      await puter.kv.set(STORAGE_KEY, serialized);
      puterSuccess = true;
      console.log('[StorageService] Saved to Puter.js');
    }
  } catch (err) {
    console.warn('[StorageService] Puter.js save failed:', err);
  }

  // Always save to localStorage as backup
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
    console.log('[StorageService] Saved to localStorage');
  } catch (err) {
    console.error('[StorageService] localStorage save failed:', err);
  }

  // If both failed, throw error
  if (!puterSuccess && !localStorage.getItem(STORAGE_KEY)) {
    throw new Error('Failed to save data to both Puter.js and localStorage');
  }
}

// Note: All partial-update helpers (saveGoals, saveHabits, etc.) have been removed.
// AppContext handles all persistence directly via saveAppData() with a full AppData snapshot.
// This prevents race conditions where partial saves could overwrite unrelated data.
