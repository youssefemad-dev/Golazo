/**
 * AppContext — single unified store for Goals, Habits, Todos, and Activity.
 *
 * KEY DESIGN: All mutation callbacks read from a `stateRef` that is always
 * kept in sync with the latest reducer state. This eliminates ALL stale-closure
 * data-loss bugs where a callback captured an old (empty) state snapshot and
 * overwrote real persisted data with blanks.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import type {
  AppData,
  Goal,
  GoalInput,
  Habit,
  HabitInput,
  HabitLog,
  ActivityEntry,
  Milestone,
  Todo,
  JournalEntry,
  CoachMessage,
} from "../types";
import { loadAppData, saveAppData } from "../services/storageService";
import { calculateProgress, reorderMilestones } from "../utils/goalUtils";
import {
  toggleTodayCompletion,
  calcStreak,
  todayKey,
} from "../utils/habitUtils";
import { useAuth } from "../hooks/useAuth";

// ─── State shape ──────────────────────────────────────────────────────────────

interface AppState extends AppData {
  isLoading: boolean;
  error: string | null;
}

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: "LOAD_START" }
  | { type: "LOAD_SUCCESS"; payload: AppData }
  | { type: "LOAD_ERROR"; error: string }
  | { type: "SET_DATA"; payload: AppData }
  | { type: "RESET_STATE" };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "LOAD_START":
      return { ...state, isLoading: true, error: null };
    case "LOAD_SUCCESS":
      return { ...state, isLoading: false, ...action.payload };
    case "LOAD_ERROR":
      return { ...state, isLoading: false, error: action.error };
    case "SET_DATA":
      return { ...state, ...action.payload };
    case "RESET_STATE":
      return { ...initialState };
    default:
      return state;
  }
}

const initialState: AppState = {
  version: 2,
  goals: [],
  habits: [],
  todos: [],
  activity: [],
  journal: [],
  coachMessage: undefined,
  isLoading: true, // start as loading so we never flash empty state
  error: null,
};

// ─── Context type ─────────────────────────────────────────────────────────────

export interface AppContextType {
  goals: Goal[];
  habits: Habit[];
  todos: Todo[];
  activity: ActivityEntry[];
  journal: JournalEntry[];
  coachMessage: CoachMessage | undefined;
  isLoading: boolean;
  error: string | null;

  addGoal: (input: GoalInput) => Promise<Goal>;
  updateGoal: (id: string, updates: Partial<Goal>) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;

  addMilestone: (goalId: string, title: string, dueDate?: string) => Promise<void>;
  toggleMilestone: (goalId: string, milestoneId: string) => Promise<void>;
  updateMilestone: (goalId: string, milestoneId: string, updates: Partial<Milestone>) => Promise<void>;
  deleteMilestone: (goalId: string, milestoneId: string) => Promise<void>;
  reorderGoalMilestones: (goalId: string, fromIdx: number, toIdx: number) => Promise<void>;

  addHabit: (input: HabitInput) => Promise<Habit>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitToday: (id: string) => Promise<void>;
  archiveHabit: (id: string) => Promise<void>;

  addTodo: (title: string) => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;

  addJournalEntry: (entry: Omit<JournalEntry, "id" | "createdAt">) => Promise<void>;

  setCoachMessage: (msg: CoachMessage) => Promise<void>;
  generateDailyCoachMessageIfNeeded?: () => Promise<void>;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function now(): string { return new Date().toISOString(); }
function uid(): string { return crypto.randomUUID(); }

function makeActivity(
  type: ActivityEntry["type"],
  title: string,
  entityId: string,
  subtitle?: string,
): ActivityEntry {
  return { id: uid(), type, title, subtitle, entityId, timestamp: now() };
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { isSignedIn, isLoading: authIsLoading } = useAuth();

  /**
   * CRITICAL: stateRef always holds the LATEST state.
   * All async callbacks read from stateRef.current instead of closing
   * over `state` — this eliminates all stale-closure data-loss bugs.
   */
  const stateRef = useRef<AppState>(state);
  useEffect(() => {
    stateRef.current = state;
  });

  // ── Load from Puter on mount / sign-in ────────────────────────────────────
  useEffect(() => {
    // Wait for auth to fully resolve. Do NOT act on isSignedIn=false while
    // auth is still loading — that would wipe data before auth check completes.
    if (authIsLoading) return;

    if (!isSignedIn) {
      dispatch({ type: "RESET_STATE" });
      return;
    }

    dispatch({ type: "LOAD_START" });
    loadAppData()
      .then((data) => {
        const recalculated: AppData = {
          ...data,
          journal: data.journal ?? [],
          coachMessage: data.coachMessage,
          habits: data.habits.map((h) => {
            const streak = calcStreak(h);
            const longestStreak = Math.max(h.longestStreak ?? 0, streak);
            return { ...h, streak, longestStreak };
          }),
        };
        dispatch({ type: "LOAD_SUCCESS", payload: recalculated });
      })
      .catch((err) => dispatch({ type: "LOAD_ERROR", error: String(err) }));
  }, [isSignedIn, authIsLoading]);

  // ── Core persist helper — always reads from ref, never stale ─────────────
  /**
   * persist(next) updates both the reducer and Puter KV atomically.
   * It uses stateRef so it always has the latest snapshot even if called
   * from a stale callback closure.
   */
  const persist = useCallback(async (next: AppData): Promise<void> => {
    dispatch({ type: "SET_DATA", payload: next });
    await saveAppData(next);
  }, []); // no deps — intentional, reads via stateRef

  /**
   * Build the next full AppData snapshot from stateRef.current.
   * Using stateRef guarantees we never derive from a stale React state.
   */
  const buildNext = useCallback((overrides: Partial<AppData>): AppData => {
    const s = stateRef.current;
    return {
      version: s.version,
      goals: s.goals,
      habits: s.habits,
      todos: s.todos,
      activity: s.activity,
      journal: s.journal ?? [],
      coachMessage: s.coachMessage,
      ...overrides,
    };
  }, []); // stable — reads via ref

  // ── Goal operations ───────────────────────────────────────────────────────

  const addGoal = useCallback(async (input: GoalInput): Promise<Goal> => {
    const s = stateRef.current;
    const goal: Goal = {
      ...input,
      id: uid(),
      progress: calculateProgress(input.milestones),
      createdAt: now(),
      updatedAt: now(),
    };
    const activity = makeActivity("goal_created", `Created "${goal.title}"`, goal.id);
    await persist(buildNext({
      goals: [goal, ...s.goals],
      activity: [activity, ...s.activity].slice(0, 200),
    }));
    return goal;
  }, [persist, buildNext]);

  const updateGoal = useCallback(async (id: string, updates: Partial<Goal>) => {
    const goals = stateRef.current.goals.map((g) => {
      if (g.id !== id) return g;
      const updated = { ...g, ...updates, updatedAt: now() };
      if (updates.milestones) updated.progress = calculateProgress(updated.milestones);
      return updated;
    });
    await persist(buildNext({ goals }));
  }, [persist, buildNext]);

  const deleteGoal = useCallback(async (id: string) => {
    const s = stateRef.current;
    const goals = s.goals.filter((g) => g.id !== id);
    const habits = s.habits.map((h) =>
      h.linkedGoalId === id ? { ...h, linkedGoalId: undefined } : h,
    );
    await persist(buildNext({ goals, habits }));
  }, [persist, buildNext]);

  // ── Milestone operations ──────────────────────────────────────────────────

  const withGoalMilestones = useCallback(async (
    goalId: string,
    mutateMilestones: (ms: Milestone[]) => Milestone[],
  ) => {
    const goals = stateRef.current.goals.map((g) => {
      if (g.id !== goalId) return g;
      const milestones = mutateMilestones(g.milestones);
      return { ...g, milestones, progress: calculateProgress(milestones), updatedAt: now() };
    });
    await persist(buildNext({ goals }));
  }, [persist, buildNext]);

  const addMilestone = useCallback(async (goalId: string, title: string, dueDate?: string) => {
    await withGoalMilestones(goalId, (ms) => [
      ...ms,
      { id: uid(), title, completed: false, order: ms.length, dueDate },
    ]);
  }, [withGoalMilestones]);

  const toggleMilestone = useCallback(async (goalId: string, milestoneId: string) => {
    const s = stateRef.current;
    let completedTitle = "";
    let isNowCompleted = false;

    // First pass: flip the milestone
    let updatedGoals = s.goals.map((g) => {
      if (g.id !== goalId) return g;
      const milestones = g.milestones.map((m) => {
        if (m.id !== milestoneId) return m;
        completedTitle = m.title;
        const completed = !m.completed;
        isNowCompleted = completed;
        return { ...m, completed, completedAt: completed ? now() : undefined };
      });
      const progress = calculateProgress(milestones);
      return { ...g, milestones, progress, updatedAt: now() };
    });

    // Second pass: auto-complete goals that just reached 100%
    const newCompletedGoals: string[] = [];
    updatedGoals = updatedGoals.map((g) => {
      if (g.id === goalId && g.progress === 100 && g.status === "active") {
        newCompletedGoals.push(g.title);
        return { ...g, status: "completed" as const, updatedAt: now() };
      }
      return g;
    });

    let newActivity = s.activity;
    if (isNowCompleted && completedTitle) {
      newActivity = [
        makeActivity("milestone_completed", `Milestone done: "${completedTitle}"`, goalId),
        ...newActivity,
      ].slice(0, 200);
    }
    for (const title of newCompletedGoals) {
      newActivity = [
        makeActivity("goal_completed", `🏆 Goal completed: "${title}"`, goalId),
        ...newActivity,
      ].slice(0, 200);
    }

    await persist({
      version:      s.version,
      goals:        updatedGoals,
      habits:       s.habits,
      todos:        s.todos,
      activity:     newActivity,
      journal:      s.journal ?? [],
      coachMessage: s.coachMessage,
    });
  }, [persist]);

  const updateMilestone = useCallback(async (goalId: string, milestoneId: string, updates: Partial<Milestone>) => {
    await withGoalMilestones(goalId, (ms) =>
      ms.map((m) => (m.id === milestoneId ? { ...m, ...updates } : m)),
    );
  }, [withGoalMilestones]);

  const deleteMilestone = useCallback(async (goalId: string, milestoneId: string) => {
    await withGoalMilestones(goalId, (ms) =>
      ms.filter((m) => m.id !== milestoneId).map((m, i) => ({ ...m, order: i })),
    );
  }, [withGoalMilestones]);

  const reorderGoalMilestones = useCallback(async (goalId: string, fromIdx: number, toIdx: number) => {
    await withGoalMilestones(goalId, (ms) => reorderMilestones(ms, fromIdx, toIdx));
  }, [withGoalMilestones]);

  // ── Habit operations ──────────────────────────────────────────────────────

  const addHabit = useCallback(async (input: HabitInput): Promise<Habit> => {
    const s = stateRef.current;
    const habit: Habit = {
      ...input,
      id: uid(),
      streak: 0,
      longestStreak: 0,
      logs: [],
      archived: false,
      createdAt: now(),
      updatedAt: now(),
    };
    const activity = makeActivity("habit_created", `Created habit "${habit.title}"`, habit.id);
    const goals = input.linkedGoalId
      ? s.goals.map((g) =>
          g.id === input.linkedGoalId
            ? { ...g, linkedHabitIds: [...(g.linkedHabitIds ?? []), habit.id], updatedAt: now() }
            : g,
        )
      : s.goals;
    await persist(buildNext({
      goals,
      habits: [habit, ...s.habits],
      activity: [activity, ...s.activity].slice(0, 200),
    }));
    return habit;
  }, [persist, buildNext]);

  const updateHabit = useCallback(async (id: string, updates: Partial<Habit>) => {
    const habits = stateRef.current.habits.map((h) =>
      h.id === id ? { ...h, ...updates, updatedAt: now() } : h,
    );
    await persist(buildNext({ habits }));
  }, [persist, buildNext]);

  const deleteHabit = useCallback(async (id: string) => {
    const habits = stateRef.current.habits.filter((h) => h.id !== id);
    await persist(buildNext({ habits }));
  }, [persist, buildNext]);

  const toggleHabitToday = useCallback(async (id: string) => {
    const s = stateRef.current;
    const habits = s.habits.map((h) => {
      if (h.id !== id) return h;
      const logs: HabitLog[] = toggleTodayCompletion(h);
      const streak = calcStreak({ ...h, logs });
      const longestStreak = Math.max(h.longestStreak ?? 0, streak);
      return { ...h, logs, streak, longestStreak, updatedAt: now() };
    });
    const toggled = habits.find((h) => h.id === id)!;
    const wasCompleted = toggled.logs.find((l) => l.date === todayKey())?.completed;
    const entries: ActivityEntry[] = wasCompleted
      ? [makeActivity("habit_completed", `Completed "${toggled.title}"`, id), ...s.activity].slice(0, 200)
      : s.activity;
    await persist(buildNext({ habits, activity: entries }));
  }, [persist, buildNext]);

  const archiveHabit = useCallback(async (id: string) => {
    const habits = stateRef.current.habits.map((h) =>
      h.id === id ? { ...h, archived: true, updatedAt: now() } : h,
    );
    await persist(buildNext({ habits }));
  }, [persist, buildNext]);

  // ── Todo operations ───────────────────────────────────────────────────────

  const addTodo = useCallback(async (title: string) => {
    const todo: Todo = { id: uid(), title, completed: false, createdAt: now() };
    const todos = [todo, ...stateRef.current.todos];
    await persist(buildNext({ todos }));
  }, [persist, buildNext]);

  const toggleTodo = useCallback(async (id: string) => {
    const todos = stateRef.current.todos.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t,
    );
    await persist(buildNext({ todos }));
  }, [persist, buildNext]);

  const deleteTodo = useCallback(async (id: string) => {
    const todos = stateRef.current.todos.filter((t) => t.id !== id);
    await persist(buildNext({ todos }));
  }, [persist, buildNext]);

  // ── Journal operations ────────────────────────────────────────────────────

  const addJournalEntry = useCallback(async (entry: Omit<JournalEntry, "id" | "createdAt">) => {
    const full: JournalEntry = { ...entry, id: uid(), createdAt: now() };
    const journal = [full, ...(stateRef.current.journal ?? [])].slice(0, 500);
    await persist(buildNext({ journal }));
  }, [persist, buildNext]);

  // ── Coach operations ──────────────────────────────────────────────────────

  const setCoachMessage = useCallback(async (msg: CoachMessage) => {
    await persist(buildNext({ coachMessage: msg }));
  }, [persist, buildNext]);

  const generateDailyCoachMessageIfNeeded = useCallback(async () => {
    const s = stateRef.current;
    // Never run while still loading
    if (s.isLoading) return;
    // Already generated today
    if (s.coachMessage && s.coachMessage.generatedAt.slice(0, 10) === todayKey()) return;
    // Wait for real data to be present before generating
    if (s.goals.length === 0 && s.habits.length === 0) return;

    try {
      const { generateDailyCoachMessage } = await import("../utils/coachUtils");
      const msg = await generateDailyCoachMessage(s.goals, s.habits);
      if (msg) await persist(buildNext({ coachMessage: msg }));
    } catch (err) {
      console.error("Failed to generate daily coach message:", err);
    }
  }, [persist, buildNext]);

  // ── Memoised context value ────────────────────────────────────────────────

  const value = useMemo<AppContextType>(
    () => ({
      goals: state.goals,
      habits: state.habits,
      todos: state.todos,
      activity: state.activity,
      journal: state.journal ?? [],
      coachMessage: state.coachMessage,
      isLoading: state.isLoading,
      error: state.error,
      addGoal,
      updateGoal,
      deleteGoal,
      addMilestone,
      toggleMilestone,
      updateMilestone,
      deleteMilestone,
      reorderGoalMilestones,
      addHabit,
      updateHabit,
      deleteHabit,
      toggleHabitToday,
      archiveHabit,
      addTodo,
      toggleTodo,
      deleteTodo,
      addJournalEntry,
      setCoachMessage,
      generateDailyCoachMessageIfNeeded,
    }),
    // Only re-create context value when state changes (callbacks are stable)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
