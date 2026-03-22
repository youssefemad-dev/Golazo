/**
 * coachUtils — Daily AI Coach message generation powered by Puter.js
 *
 * Generates:
 * - Daily insights about goal balance and pace
 * - Micro-habit suggestions for underperforming areas
 * - Gentle encouragement based on patterns
 * - Weekly voice-style summaries
 */

import type { Goal, Habit, CoachMessage } from "../types";
import { calculateMomentum, getUnderperformingGoals } from "./momentumUtils";

/**
 * Generate daily AI coach message using Puter.ai.text.generate()
 * Only call this once per day to avoid API quota issues.
 */
export async function generateDailyCoachMessage(
  goals: Goal[],
  habits: Habit[],
): Promise<CoachMessage | null> {
  try {
    // Build context from last 9 days of activity
    const past9DaysContext = buildActivityContext(goals, habits, 9);

    // Find momentum differences (fastest vs slowest)
    const momentums = new Map(
      goals.map((g) => {
        const linkedHabits = habits.filter((h) =>
          g.linkedHabitIds?.includes(h.id),
        );
        const momentumResult = calculateMomentum(g, linkedHabits);
        return [g.id, momentumResult];
      }),
    );

    // Identify underperforming areas
    const underperforming = getUnderperformingGoals(goals, momentums, 50);

    // Build the prompt for Puter AI
    const prompt = buildCoachPrompt(
      past9DaysContext,
      goals,
      underperforming,
      momentums,
    );

    // Call Puter AI (if available)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (
      typeof window !== "undefined" &&
      (window as any).puter?.ai?.chat
    ) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const response = await (window as any).puter.ai.chat(prompt);
      const content = typeof response === 'string' ? response : (response?.message?.content || response?.text || getSafeDefaultMessage(underperforming));

      return {
        id: crypto.randomUUID(),
        content: content || getSafeDefaultMessage(underperforming),
        type: "insight",
        generatedAt: new Date().toISOString(),
      };
    } else {
      // Fallback: no Puter.ai available, use deterministic message
      return {
        id: crypto.randomUUID(),
        content: getSafeDefaultMessage(underperforming),
        type: "insight",
        generatedAt: new Date().toISOString(),
      };
    }
  } catch (err) {
    console.error("Failed to generate coach message:", err);
    return null;
  }
}

/**
 * Build context string from last N days of habit/goal activity
 */
function buildActivityContext(
  goals: Goal[],
  habits: Habit[],
  days: number,
): string {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  const cutoffStr = cutoffDate.toISOString().slice(0, 10);

  // Count completions per goal
  const goalCompletions = new Map<string, number>();
  goals.forEach((g) => {
    let count = 0;
    g.linkedHabitIds?.forEach((habitId) => {
      const h = habits.find((hh) => hh.id === habitId);
      if (h) {
        count += h.logs.filter(
          (l) => l.completed && l.date >= cutoffStr,
        ).length;
      }
    });
    goalCompletions.set(g.id, count);
  });

  // Sort by activity
  const sorted = Array.from(goalCompletions.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const context = sorted
    .map(([goalId, count]) => {
      const goal = goals.find((g) => g.id === goalId);
      if (!goal) return "";
      return `${goal.category}: ${goal.title} (${count} completions in last ${days} days)`;
    })
    .join(", ");

  return context;
}

/**
 * Build the prompt for Puter.ai to generate the coach message
 */
function buildCoachPrompt(
  activityContext: string,
  goals: Goal[],
  underperforming: Goal[],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  momentums: Map<string, any>,
): string {
  const fastestGoal = Array.from(momentums.entries()).sort(
    (a, b) => b[1].score - a[1].score,
  )[0];

  let prompt = `You are an empathetic life coach helping someone balance their goals. `;
  prompt += `Their top active goals focus on: ${goals.map((g) => g.category).join(", ")}. `;

  if (activityContext) {
    prompt += `Over the last 9 days, they've been most active with: ${activityContext}. `;
  }

  if (fastestGoal) {
    const fastestGoalObj = goals.find((g) => g.id === fastestGoal[0]);
    if (fastestGoalObj) {
      prompt += `Their "${fastestGoalObj.category}" is moving ${Math.round(fastestGoal[1].score)}% momentum. `;
    }
  }

  if (underperforming.length > 0) {
    const underperformingNames = underperforming
      .slice(0, 2)
      .map((g) => `"${g.category}: ${g.title}"`)
      .join(" and ");
    prompt += `They've been slower with ${underperformingNames}. `;
    prompt += `Suggest 1-2 micro-habits (5-10 min each) to help them make progress without overwhelm. `;
  }

  prompt += `Keep response brief (2-3 sentences). Focus on encouragement and one actionable suggestion.`;

  return prompt;
}

/**
 * Fallback message when AI is not available.
 * Still personalized based on data.
 */
function getSafeDefaultMessage(underperforming: Goal[]): string {
  if (underperforming.length === 0) {
    return "You're keeping a great balance across your goals! Keep this momentum going. 💪";
  }

  const slowGoal = underperforming[0];
  return `Your ${slowGoal.category} goal is moving a bit slower. Consider a quick 5-min habit to reignite momentum? Remember: even tiny steps count! 🌱`;
}

/**
 * Generate a weekly voice-style summary (text-based)
 * Called once per week, compares progress across all goals
 */
export async function generateWeeklySummary(
  goals: Goal[],
  habits: Habit[],
  weekStart: string, // YYYY-MM-DD
): Promise<string> {
  try {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    const weekEndStr = weekEnd.toISOString().slice(0, 10);

    // Count completions per goal for the week
    const weeklyStats = goals.map((g) => {
      let completions = 0;
      g.linkedHabitIds?.forEach((habitId) => {
        const h = habits.find((hh) => hh.id === habitId);
        if (h) {
          completions += h.logs.filter(
            (l) => l.completed && l.date >= weekStart && l.date <= weekEndStr,
          ).length;
        }
      });
      return { goal: g, completions };
    });

    const totalCompletions = weeklyStats.reduce(
      (sum, s) => sum + s.completions,
      0,
    );
    const avgStreak =
      habits.reduce((sum, h) => sum + h.streak, 0) / Math.max(habits.length, 1);

    const summaryPrompt = `
      Summarize this person's week in a warm, congratulatory voice (1-2 sentences).
      
      - Total habit completions: ${totalCompletions}
      - Average streak across habits: ${Math.round(avgStreak)} days
      - Key focus areas: ${weeklyStats.map((s) => s.goal.category).join(", ")}
      
      Highlight ONE positive identity they're developing (e.g., "You're becoming someone who finishes what they start").
      Keep it brief, motivational, focus on their growth.
    `;

    // Try to use Puter AI
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (
      typeof window !== "undefined" &&
      (window as any).puter?.ai?.chat
    ) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const response = await (window as any).puter.ai.chat(summaryPrompt);
      const text = typeof response === 'string' ? response : (response?.message?.content || response?.text || defaultWeeklySummary(totalCompletions, avgStreak));
      return text || defaultWeeklySummary(totalCompletions, avgStreak);
    } else {
      return defaultWeeklySummary(totalCompletions, avgStreak);
    }
  } catch (err) {
    console.error("Failed to generate weekly summary:", err);
    return "Great work this week! You're building powerful habits. Keep it up! 🌟";
  }
}

/**
 * Safe fallback for weekly summary
 */
function defaultWeeklySummary(completions: number, avgStreak: number): string {
  if (completions === 0) {
    return "This week was quieter. No pressure—starting fresh is always an option. 💜";
  }
  if (completions > 30) {
    return `You crushed it this week with ${completions} completions! You're becoming someone who actually finishes what they start. 🚀`;
  }
  if (avgStreak > 7) {
    return `Solid week with ${completions} completions. Your ${Math.round(avgStreak)}-day streaks show real consistency. 💪`;
  }
  return `You completed ${completions} habits this week. That's building momentum!`;
}

/**
 * Generate restart ritual suggestion for missed days
 * Shows only if missed 3+ consecutive days
 */
export function generateRestartRitual(
  goalTitle: string,
  missedDays: number,
): string {
  const durations = ["2-minute", "5-minute", "10-minute"];
  const idx = Math.min(2, Math.floor(missedDays / 3));
  const duration = durations[idx];

  return `
You missed ${missedDays} day${missedDays > 1 ? "s" : ""}, and that's totally normal. 

Here's a ${duration} restart ritual for "${goalTitle}":
- Start small: commit to just ONE tiny version of your habit today
- No pressure to be perfect—you're building back, not starting over
- Celebrate just showing up 🎉

Remember: every champion has comeback stories. Let's go!
  `;
}
