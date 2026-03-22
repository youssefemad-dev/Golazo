/**
 * momentumUtils — Momentum Score calculation engine.
 *
 * Momentum Score reflects how fast a goal is moving, factoring in:
 *  - Base habit completion rate
 *  - Streak consistency bonus
 *  - Velocity vs. last 30 days
 *  - Goal-linked habit coverage
 */

import type { Goal, Habit } from "../types";

export interface MomentumResult {
  /** 0–100 normalised momentum score */
  score: number;
  /** Descriptive label */
  label: "Stalled" | "Slow" | "Building" | "Strong" | "On Fire 🔥";
  /** Hex colour matching label */
  color: string;
  /** Streak bonus applied (0-1) */
  streakBonus: number;
  /** Velocity multiplier vs last 30d (1 = same, >1 = faster) */
  velocityMultiplier: number;
  /** Estimated days to reach 100% progress */
  daysToComplete: number | null;
  /** Projected completion ISO date string or null */
  projectedDate: string | null;
  /** Confidence level 0-100 */
  confidence: number;
}

/** Returns the YYYY-MM-DD string for `n` days ago */
function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

/** Completion rate for a habit over a given date range */
function rangeRate(habit: Habit, startDate: string, endDate: string): number {
  const completedSet = new Set(
    habit.logs.filter((l) => l.completed).map((l) => l.date),
  );
  let hit = 0;
  let total = 0;
  let cursor = new Date(startDate + "T12:00:00");
  const end = new Date(endDate + "T12:00:00");
  while (cursor <= end) {
    const key = cursor.toISOString().slice(0, 10);
    if (completedSet.has(key)) hit++;
    total++;
    cursor.setDate(cursor.getDate() + 1);
  }
  return total > 0 ? hit / total : 0;
}

/**
 * Core Momentum calculation for one goal.
 */
export function calculateMomentum(goal: Goal, habits: Habit[]): MomentumResult {
  const linkedHabits = habits.filter(
    (h) =>
      !h.archived &&
      ((goal.linkedHabitIds ?? []).includes(h.id) ||
        h.linkedGoalId === goal.id),
  );

  // ── Base rate: average habit completion last 14 days ──
  const today = new Date().toISOString().slice(0, 10);
  const twoWeeksAgo = daysAgo(14);
  const baseRates = linkedHabits.map((h) => rangeRate(h, twoWeeksAgo, today));
  const baseRate =
    baseRates.length > 0
      ? baseRates.reduce((s, r) => s + r, 0) / baseRates.length
      : 0;

  // ── Streak bonus: best streak among linked habits ──
  const bestStreak = linkedHabits.reduce(
    (max, h) => Math.max(max, h.streak),
    0,
  );
  const streakBonus = Math.min(0.25, bestStreak * 0.03); // up to +25%

  // ── Velocity: compare last 7 days vs previous 7 days ──
  const last7Start = daysAgo(7);
  const prev7Start = daysAgo(14);
  const prev7End = daysAgo(8);
  const last7Rate =
    linkedHabits.length > 0
      ? linkedHabits
          .map((h) => rangeRate(h, last7Start, today))
          .reduce((s, r) => s + r, 0) / linkedHabits.length
      : 0;
  const prev7Rate =
    linkedHabits.length > 0
      ? linkedHabits
          .map((h) => rangeRate(h, prev7Start, prev7End))
          .reduce((s, r) => s + r, 0) / linkedHabits.length
      : 0;
  const velocityMultiplier =
    prev7Rate > 0
      ? Math.min(2, last7Rate / prev7Rate)
      : last7Rate > 0
        ? 1.2
        : 1;

  // ── Raw score (0-1) ──
  const raw = (baseRate + streakBonus) * velocityMultiplier;
  const score = Math.min(100, Math.round(raw * 100));

  // ── Label + colour ──
  let label: MomentumResult["label"];
  let color: string;
  if (score >= 80) {
    label = "On Fire 🔥";
    color = "#f97316";
  } else if (score >= 60) {
    label = "Strong";
    color = "#14b8a6";
  } else if (score >= 40) {
    label = "Building";
    color = "#3b82f6";
  } else if (score >= 20) {
    label = "Slow";
    color = "#f59e0b";
  } else {
    label = "Stalled";
    color = "#94a3b8";
  }

  // ── Projection ──
  const remaining = 100 - goal.progress;
  let daysToComplete: number | null = null;
  let projectedDate: string | null = null;
  let confidence = 0;

  if (score > 5 && remaining > 0) {
    // Estimate daily progress pace: assume 1 completed milestone per (habitRate) * 7 days
    // Simple linear extrapolation based on recent progress change
    const recentProgressPerDay = baseRate * velocityMultiplier * 0.35; // ~35% weight
    if (recentProgressPerDay > 0) {
      daysToComplete = Math.round(remaining / recentProgressPerDay);
      const projected = new Date();
      projected.setDate(projected.getDate() + daysToComplete);
      projectedDate = projected.toISOString().slice(0, 10);
      confidence = Math.min(
        90,
        Math.round(score * 0.85 + (bestStreak > 7 ? 10 : 0)),
      );
    }
  }

  return {
    score,
    label,
    color,
    streakBonus,
    velocityMultiplier,
    daysToComplete,
    projectedDate,
    confidence,
  };
}

/**
 * Formats days into a human-readable string: "4 months & 12 days"
 */
export function formatDaysRemaining(days: number): string {
  if (days < 1) return "Very soon";
  if (days < 7) return `${days} day${days !== 1 ? "s" : ""}`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    const rem = days % 7;
    return rem > 0
      ? `${weeks}w ${rem}d`
      : `${weeks} week${weeks !== 1 ? "s" : ""}`;
  }
  const months = Math.floor(days / 30);
  const remDays = days % 30;
  if (remDays === 0) return `${months} month${months !== 1 ? "s" : ""}`;
  return `${months} month${months !== 1 ? "s" : ""} & ${remDays} day${remDays !== 1 ? "s" : ""}`;
}

/**
 * Get underperforming goals (for AI coach recommendations)
 */
export function getUnderperformingGoals(
  goals: Goal[],
  momentums: Map<string, MomentumResult>,
  threshold = 50,
): Goal[] {
  return goals.filter((g) => {
    const m = momentums.get(g.id);
    return m && m.score < threshold && g.status === "active";
  });
}

/**
 * Compute the Wheel of Life balance scores (0-100) per category.
 * Based on: habit completion rates + goal progress in each category.
 */
export function wheelOfLife(
  goals: Goal[],
  habits: Habit[],
): Record<string, number> {
  const CATS = [
    "Health",
    "Fitness",
    "Career",
    "Finance",
    "Learning",
    "Personal",
    "Relationships",
    "Creativity",
    "Religious",
    "Other",
  ];
  const result: Record<string, number> = {};
  const fourteenAgo = daysAgo(14);
  const nowKey = new Date().toISOString().slice(0, 10);

  for (const cat of CATS) {
    const catGoals = goals.filter(
      (g) => g.category === cat && g.status === "active",
    );
    const catHabits = habits.filter((h) => h.category === cat && !h.archived);

    const goalScore =
      catGoals.length > 0
        ? catGoals.reduce((s, g) => s + g.progress, 0) / catGoals.length
        : 0;

    const habitScore =
      catHabits.length > 0
        ? (catHabits
            .map((h) => rangeRate(h, fourteenAgo, nowKey))
            .reduce((s, r) => s + r, 0) /
            catHabits.length) *
          100
        : 0;

    if (catGoals.length === 0 && catHabits.length === 0) {
      result[cat] = 0;
    } else {
      result[cat] = Math.round((goalScore + habitScore) / 2);
    }
  }

  return result;
}

/**
 * Identify which habits a user has missed in the last 3+ days
 * (for the Forgiveness system).
 */
export function getMissedHabits(
  habits: Habit[],
): { habit: Habit; missedDays: number }[] {
  const today = new Date().toISOString().slice(0, 10);
  const result: { habit: Habit; missedDays: number }[] = [];

  for (const habit of habits) {
    if (habit.archived || habit.frequency !== "daily") continue;
    let missedDays = 0;
    for (let i = 1; i <= 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const log = habit.logs.find((l) => l.date === key);
      if (!log || !log.completed) {
        missedDays++;
      } else {
        break; // completed on this day — stop counting backwards
      }
    }
    if (missedDays >= 2) {
      result.push({ habit, missedDays });
    }
  }
  return result.sort((a, b) => b.missedDays - a.missedDays);
}
