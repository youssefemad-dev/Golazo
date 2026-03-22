/**
 * restartUtils.ts
 *
 * Utilities for the Forgiveness & Gentle Restart system
 * - Detects when someone has missed 3+ consecutive days
 * - Generates personalized restart ritual suggestions
 * - No guilt, only compassion
 */

import type { Habit } from "../types";
import { todayKey } from "./habitUtils";

export interface RestartSuggestion {
  goalTitle: string;
  missedDays: number;
  microHabitTitle: string;
  durationMinutes: number;
  affirmation: string;
}

/**
 * Check if a habit needs a restart ritual.
 * Returns the number of consecutive missed days (or 0 if not needed)
 */
export function getMissedConsecutiveDays(habit: Habit): number {
  const today = todayKey();
  const completedDays = new Set(
    habit.logs.filter((l) => l.completed).map((l) => l.date),
  );

  let missedDays = 0;
  const current = new Date(today);

  // Walk backwards from today to find consecutive misses
  while (missedDays < 365) {
    const dateKey = current.toISOString().slice(0, 10);
    if (!completedDays.has(dateKey)) {
      missedDays++;
    } else {
      break; // Hit a completion, stop counting
    }
    current.setDate(current.getDate() - 1);
  }

  return missedDays;
}

/**
 * Generate a restart ritual with a micro-habit suggestion
 */
export function generateRestartRitual(
  habitTitle: string,
  missedDays: number,
): RestartSuggestion {
  // Determine ritual intensity based on missed days
  let durationMinutes = 2;
  if (missedDays >= 7) durationMinutes = 5;
  if (missedDays >= 14) durationMinutes = 10;

  // Generate affirmations based on pattern
  const affirmations = [
    "Everyone misses days. Champions get back up.",
    "Your future self is proud you're restarting.",
    "Progress > Perfection. Always.",
    "Missed days don't erase your progress.",
    "One day back on track changes everything.",
  ];

  const affirmation =
    affirmations[Math.floor(Math.random() * affirmations.length)];

  // Create a micro-version of the habit
  const microHabits: Record<string, string> = {
    run: "1-minute walk",
    meditate: "2-minute breathing",
    read: "5-minute page",
    workout: "10 push-ups or stretches",
    write: "one paragraph",
    practice: "5 minutes",
    study: "10-minute session",
    code: "one small problem",
    clean: "one room or corner",
    cook: "one simple meal",
  };

  // Try to match habit title to a micro-version
  let microHabitTitle = `5-minute ${habitTitle}`;
  const lowerTitle = habitTitle.toLowerCase();
  for (const [key, value] of Object.entries(microHabits)) {
    if (lowerTitle.includes(key)) {
      microHabitTitle = value;
      break;
    }
  }

  return {
    goalTitle: habitTitle,
    missedDays,
    microHabitTitle,
    durationMinutes,
    affirmation,
  };
}

/**
 * Should we show restart ritual for this habit?
 */
export function shouldShowRestartRitual(habit: Habit): boolean {
  return getMissedConsecutiveDays(habit) >= 3;
}
