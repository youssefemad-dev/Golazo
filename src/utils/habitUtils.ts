/**
 * habitUtils — pure helpers for Habit domain logic.
 */

import type { Habit, HabitLog } from '../types';

/** Today's date key: YYYY-MM-DD */
export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Check whether a habit was completed on a given date key */
export function isCompletedOn(habit: Habit, dateKey: string): boolean {
  return habit.logs.some((l) => l.date === dateKey && l.completed);
}

/** Toggle completion for today, returning an updated logs array */
export function toggleTodayCompletion(habit: Habit): HabitLog[] {
  const key = todayKey();
  const existing = habit.logs.find((l) => l.date === key);
  if (existing) {
    // flip it
    return habit.logs.map((l) =>
      l.date === key ? { ...l, completed: !l.completed } : l,
    );
  }
  return [{ date: key, completed: true }, ...habit.logs];
}

/**
 * Recalculate current streak (consecutive days up to today, backwards).
 * Accounts for 'daily' habits only; weekly habits always return stored streak.
 */
export function calcStreak(habit: Habit): number {
  if (habit.frequency !== 'daily') return habit.streak;
  const completedDays = new Set(
    habit.logs.filter((l) => l.completed).map((l) => l.date),
  );
  let streak = 0;
  const now = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (completedDays.has(key)) {
      streak++;
    } else if (i > 0) {
      break; // gap → stop
    }
  }
  return streak;
}

/** Returns an array of 7 date-keys for the current week (Mon→Sun) */
export function currentWeekKeys(): string[] {
  const keys: string[] = [];
  const now = new Date();
  // Start from Monday
  const day = now.getDay(); // 0=Sun
  const diff = (day === 0 ? -6 : 1 - day);
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + diff + i);
    keys.push(d.toISOString().slice(0, 10));
  }
  return keys;
}

/** Completion rate over the last `n` days (0-100) */
export function completionRate(habit: Habit, days = 30): number {
  const completedSet = new Set(
    habit.logs.filter((l) => l.completed).map((l) => l.date),
  );
  let hit = 0;
  const now = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    if (completedSet.has(d.toISOString().slice(0, 10))) hit++;
  }
  return Math.round((hit / days) * 100);
}
