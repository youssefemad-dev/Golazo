/**
 * RestartRitual.tsx
 *
 * Compassionate modal for when someone misses 3+ days.
 * Offers a gentle, micro-habit based way to restart.
 * No guilt. Ever.
 */

import { useState } from "react";
import { useApp } from "../contexts/AppContext";
import type { Habit } from "../types";
import {
  generateRestartRitual,
  getMissedConsecutiveDays,
} from "../utils/restartUtils";

interface RestartRitualProps {
  habit: Habit;
  onClose?: () => void;
  onComplete?: () => void;
}

export function RestartRitual({
  habit,
  onClose,
  onComplete,
}: RestartRitualProps) {
  const { updateHabit, toggleHabitToday } = useApp();
  const [isAccepting, setIsAccepting] = useState(false);

  const missedDays = getMissedConsecutiveDays(habit);
  const ritual = generateRestartRitual(habit.title, missedDays);

  const handleAcceptRitual = async () => {
    setIsAccepting(true);
    try {
      // Mark the habit as done today (completing the micro-habit counts!)
      await toggleHabitToday(habit.id);

      // Update to track that we showed the ritual
      await updateHabit(habit.id, {
        ...habit,
        missedConsecutiveDays: 0,
      });

      setIsAccepting(false);
      onComplete?.();
    } catch (err) {
      console.error("Failed to accept restart ritual:", err);
      setIsAccepting(false);
    }
  };

  const handleSkip = () => {
    onClose?.();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="text-5xl">🤗</div>
          <h1 className="text-3xl font-bold text-slate-900">Time to Restart</h1>
          <p className="text-slate-600">
            You missed {missedDays} day{missedDays > 1 ? "s" : ""}, and that's
            totally normal.
          </p>
        </div>

        {/* Affirmation */}
        <div className="bg-gradient-to-r from-teal-50 to-emerald-50 rounded-2xl border-l-4 border-teal-500 p-6">
          <p className="text-lg font-semibold text-slate-800 italic">
            "{ritual.affirmation}"
          </p>
        </div>

        {/* Ritual Details */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Your Restart Ritual
          </h2>

          <div className="bg-slate-50 rounded-xl p-6 space-y-4">
            <div className="flex items-start gap-4">
              <div className="text-4xl">⏱️</div>
              <div>
                <p className="font-semibold text-slate-900">
                  {ritual.durationMinutes}-Minute Commitment
                </p>
                <p className="text-sm text-slate-600">
                  Just today. No bigger expectations.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 flex items-start gap-4">
              <div className="text-4xl">🎯</div>
              <div>
                <p className="font-semibold text-slate-900">
                  {ritual.microHabitTitle}
                </p>
                <p className="text-sm text-slate-600">
                  This might not be your full habit, and that's okay. Mini wins
                  count!
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 flex items-start gap-4">
              <div className="text-4xl">✨</div>
              <div>
                <p className="font-semibold text-slate-900">Then Celebrate</p>
                <p className="text-sm text-slate-600">
                  You decided to come back. That takes courage.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Key Message */}
        <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
          <p className="text-sm text-amber-900">
            <span className="font-semibold">Remember:</span> Every champion has
            comeback stories. You're not restarting from zero—you're building on
            who you've become.
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={handleSkip}
            className="flex-1 px-4 py-3 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl font-semibold transition-colors"
          >
            Maybe Later
          </button>
          <button
            onClick={handleAcceptRitual}
            disabled={isAccepting}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 disabled:opacity-50 text-white rounded-xl font-semibold transition-all"
          >
            {isAccepting ? "Starting..." : "Let's Go! 🚀"}
          </button>
        </div>
      </div>
    </div>
  );
}
