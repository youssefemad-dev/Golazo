/**
 * StorageService — wraps puter.kv for all data persistence.
 * Strategy: primary key + backup key written on every save.
 * On load: primary → backup → localStorage backup → fresh state.
 */

import type { AppData, Goal, Habit } from "../types";

const STORAGE_KEY        = "golazo_app_data";
const STORAGE_BACKUP_KEY = "golazo_app_data_bak";
const CURRENT_VERSION    = 2;

/** A clean empty data store */
function emptyAppData(): AppData {
  return {
    version:  CURRENT_VERSION,
    goals:    [],
    habits:   [],
    todos:    [],
    activity: [],
    journal:  [],
  };
}

/**
 * Migrate persisted data from older formats.
 */
function migrate(raw: AppData): AppData {
  const data = { ...raw };

  if (data.version < 2) {
    data.goals = (data.goals || []).map((g: Goal) => ({
      ...g,
      linkedHabitIds: g.linkedHabitIds ?? [],
      type:           g.type           ?? ("outcome" as const),
      priority:       g.priority       ?? ("medium"  as const),
      status:         g.status         ?? ("active"  as const),
      description:    g.description    ?? "",
      notes:          g.notes          ?? "",
      tags:           g.tags           ?? [],
      milestones: (g.milestones || []).map((m, idx) => ({
        ...m,
        order:       m.order ?? idx,
        completedAt: m.completedAt,
        dueDate:     m.dueDate,
        notes:       m.notes,
      })),
    }));
    data.habits = (data.habits || []).map((h: Habit) => ({
      ...h,
      description:  h.description  ?? "",
      targetDays:   h.targetDays   ?? [],
      linkedGoalId: h.linkedGoalId,
      icon:         h.icon,
      color:        h.color,
      longestStreak: h.longestStreak ?? h.streak ?? 0,
      logs:          h.logs    ?? [],
      archived:      h.archived ?? false,
    }));
    data.todos    = data.todos    || [];
    data.activity = data.activity || [];
    data.journal  = data.journal  || [];
    data.version  = 2;
  }

  return data;
}

/** Validate that parsed data has the required shape */
function isValidAppData(parsed: unknown): parsed is AppData {
  if (!parsed || typeof parsed !== "object") return false;
  const p = parsed as Record<string, unknown>;
  return (
    Array.isArray(p.goals) &&
    Array.isArray(p.habits) &&
    Array.isArray(p.todos)
  );
}

/** Sanitise arrays so missing fields never crash downstream code */
function sanitise(parsed: AppData): AppData {
  if (!Array.isArray(parsed.goals))    parsed.goals    = [];
  if (!Array.isArray(parsed.habits))   parsed.habits   = [];
  if (!Array.isArray(parsed.todos))    parsed.todos    = [];
  if (!Array.isArray(parsed.activity)) parsed.activity = [];
  if (!Array.isArray(parsed.journal))  parsed.journal  = [];
  return parsed;
}

// ── Puter helpers ──────────────────────────────────────────────────────────────

interface PuterKV {
  get: (key: string) => Promise<unknown>;
  set: (key: string, value: string) => Promise<void>;
}
interface PuterAPI { kv: PuterKV }

async function getPuter(): Promise<PuterAPI | null> {
  return new Promise((resolve) => {
    if ((window as unknown as { puter?: PuterAPI }).puter) {
      resolve((window as unknown as { puter?: PuterAPI }).puter || null);
      return;
    }
    let attempts = 0;
    const interval = setInterval(() => {
      attempts++;
      if ((window as unknown as { puter?: PuterAPI }).puter) {
        clearInterval(interval);
        resolve((window as unknown as { puter?: PuterAPI }).puter || null);
      } else if (attempts > 40) {
        clearInterval(interval);
        resolve(null);
      }
    }, 50);
  });
}

/** Parse a raw Puter KV value into AppData, returning null on failure */
function parsePuterValue(raw: unknown): AppData | null {
  try {
    let valToParse: unknown = raw;
    if (typeof raw === "object" && raw !== null && "value" in raw) {
      valToParse = (raw as { value: unknown }).value;
    }
    const parsed: AppData =
      typeof valToParse === "string" ? JSON.parse(valToParse) : valToParse as AppData;

    if (!isValidAppData(parsed)) return null;
    return migrate(sanitise(parsed));
  } catch {
    return null;
  }
}

/** Load one specific Puter KV key, returns null on failure */
async function loadPuterKey(key: string): Promise<AppData | null> {
  try {
    const puter = await getPuter();
    if (!puter?.kv) return null;
    const raw = await puter.kv.get(key);
    if (!raw) return null;
    return parsePuterValue(raw);
  } catch (err) {
    console.warn(`[StorageService] Puter load "${key}" failed:`, err);
    return null;
  }
}

/** Load from localStorage, returns null on failure */
function loadLocalStorageKey(key: string): AppData | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed: AppData = JSON.parse(raw);
    if (!isValidAppData(parsed)) return null;
    return migrate(sanitise(parsed));
  } catch (err) {
    console.warn(`[StorageService] localStorage load "${key}" failed:`, err);
    return null;
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Load & migrate app data.
 * Priority: Puter primary → Puter backup → LS primary → LS backup → empty
 */
export async function loadAppData(): Promise<AppData> {
  // 1. Puter primary
  const puterPrimary = await loadPuterKey(STORAGE_KEY);
  if (puterPrimary) {
    console.log("[StorageService] Loaded from Puter (primary)");
    return puterPrimary;
  }

  // 2. Puter backup
  const puterBackup = await loadPuterKey(STORAGE_BACKUP_KEY);
  if (puterBackup) {
    console.warn("[StorageService] Loaded from Puter (backup) — primary was invalid");
    return puterBackup;
  }

  // 3. localStorage primary
  const lsPrimary = loadLocalStorageKey(STORAGE_KEY);
  if (lsPrimary) {
    console.log("[StorageService] Loaded from localStorage (primary)");
    return lsPrimary;
  }

  // 4. localStorage backup
  const lsBackup = loadLocalStorageKey(STORAGE_BACKUP_KEY);
  if (lsBackup) {
    console.warn("[StorageService] Loaded from localStorage (backup) — primary was invalid");
    return lsBackup;
  }

  console.log("[StorageService] No persisted data found – starting fresh");
  return emptyAppData();
}

/**
 * Save to Puter (primary + backup) AND localStorage (primary + backup).
 * At least one destination must succeed, otherwise throws.
 */
export async function saveAppData(data: AppData): Promise<void> {
  const serialized = JSON.stringify(data);
  let anySaveSucceeded = false;

  // ── Puter saves ──
  try {
    const puter = await getPuter();
    if (puter?.kv) {
      await puter.kv.set(STORAGE_KEY, serialized);
      // Write backup asynchronously — don't block primary save
      puter.kv.set(STORAGE_BACKUP_KEY, serialized).catch((e) =>
        console.warn("[StorageService] Puter backup write failed:", e),
      );
      anySaveSucceeded = true;
      console.log("[StorageService] Saved to Puter");
    }
  } catch (err) {
    console.warn("[StorageService] Puter save failed:", err);
  }

  // ── localStorage saves ──
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
    // Best-effort backup copy
    try { localStorage.setItem(STORAGE_BACKUP_KEY, serialized); } catch { /* ignore quota */ }
    anySaveSucceeded = true;
    console.log("[StorageService] Saved to localStorage");
  } catch (err) {
    console.error("[StorageService] localStorage save failed:", err);
  }

  if (!anySaveSucceeded) {
    throw new Error("[StorageService] All save destinations failed — data may be lost!");
  }
}
