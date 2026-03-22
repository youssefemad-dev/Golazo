/**
 * ReflectionPrompt.tsx
 *
 * Shows after marking a habit complete.
 * Quick 10-20 second reflection: "How did this make you feel like the person you want to become?"
 * Options: energized | proud | neutral | tired | motivated
 * Optional short note capture
 */

import { useState } from "react";
import { useApp } from "../contexts/AppContext";
import type { JournalEntry } from "../types";

interface ReflectionPromptProps {
  habitId: string;
  habitTitle: string;
  onComplete?: () => void;
}

type Feeling = "energized" | "proud" | "neutral" | "tired" | "motivated";

const feelingEmojis: Record<Feeling, string> = {
  energized: "⚡",
  proud: "🏅",
  neutral: "😐",
  tired: "😴",
  motivated: "🚀",
};

const feelingColors: Record<Feeling, string> = {
  energized: "bg-yellow-100 border-yellow-300 hover:bg-yellow-200",
  proud: "bg-purple-100 border-purple-300 hover:bg-purple-200",
  neutral: "bg-gray-100 border-gray-300 hover:bg-gray-200",
  tired: "bg-slate-100 border-slate-300 hover:bg-slate-200",
  motivated: "bg-rose-100 border-rose-300 hover:bg-rose-200",
};

export function ReflectionPrompt({
  habitId,
  habitTitle,
  onComplete,
}: ReflectionPromptProps) {
  const { addJournalEntry } = useApp();
  const [selectedFeeling, setSelectedFeeling] = useState<Feeling | null>(null);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedFeeling) return;

    setIsSubmitting(true);
    try {
      const entry: Omit<JournalEntry, "id" | "createdAt"> = {
        habitId,
        habitTitle,
        date: new Date().toISOString().slice(0, 10),
        feeling: selectedFeeling,
        note: note || undefined,
      };

      await addJournalEntry(entry);

      // Close and callback
      setIsSubmitting(false);
      onComplete?.();
    } catch (err) {
      console.error("Failed to save reflection:", err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-6 animate-in fade-in duration-200">
        {/* Header */}
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-900">
            ✨ Quick Reflection
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            How did completing "{habitTitle}" make you feel like the person you
            want to become?
          </p>
        </div>

        {/* Feeling buttons */}
        <div className="grid grid-cols-5 gap-2">
          {(Object.keys(feelingEmojis) as Feeling[]).map((feeling) => (
            <button
              key={feeling}
              onClick={() => setSelectedFeeling(feeling)}
              className={`
                p-3 rounded-lg border-2 transition-all font-bold text-2xl
                ${
                  selectedFeeling === feeling
                    ? `${feelingColors[feeling]} border-opacity-100 ring-2 ring-offset-2`
                    : `${feelingColors[feeling]} border-opacity-50`
                }
              `}
              title={feeling}
            >
              {feelingEmojis[feeling]}
            </button>
          ))}
        </div>

        {/* Optional note */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">
            Quick note (optional)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="How did this habit serve you today?"
            className="w-full h-20 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onComplete}
            className="flex-1 px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium transition-colors"
          >
            Skip
          </button>
          <button
            onClick={handleSubmit}
            disabled={!selectedFeeling || isSubmitting}
            className="flex-1 px-4 py-2 bg-teal-500 hover:bg-teal-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
          >
            {isSubmitting ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
