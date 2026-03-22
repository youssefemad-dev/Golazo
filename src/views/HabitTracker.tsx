import { useState, useMemo, useEffect } from "react";
import { Plus, CheckCircle2, Flame, X, Target, Link2 } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import {
  todayKey,
  isCompletedOn,
  currentWeekKeys,
  completionRate,
} from "../utils/habitUtils";
import { categoryStyles } from "../utils/goalUtils";
import { shouldShowRestartRitual } from "../utils/restartUtils";
import { ReflectionPrompt } from "../components/ReflectionPrompt";
import { RestartRitual } from "../components/RestartRitual";
import type { HabitInput, GoalCategory, Habit } from "../types";

// ─── Add Habit Modal ──────────────────────────────────────────────────────────

function AddHabitModal({ onClose }: { onClose: () => void }) {
  const { addHabit, goals } = useApp();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<GoalCategory>("Health");
  const [frequency, setFreq] = useState<"daily" | "weekly">("daily");
  const [linkedGoal, setLinked] = useState("");
  const [saving, setSaving] = useState(false);

  // Sync category with linked goal
  useEffect(() => {
    if (linkedGoal) {
      const g = goals.find((x) => x.id === linkedGoal);
      if (g) {
        setCategory(g.category);
      }
    }
  }, [linkedGoal, goals]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    const input: HabitInput = {
      title: title.trim(),
      category,
      frequency,
      linkedGoalId: linkedGoal || undefined,
    };
    await addHabit(input);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white dark:bg-[#1a2e2c] rounded-t-2xl p-6 border-t border-teal-500/20 animate-in slide-in-from-bottom duration-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">New Habit</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-teal-500/10 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-teal-500/70 mb-1 block">
              Habit Title *
            </label>
            <input
              autoFocus
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Morning Run"
              className="w-full h-12 px-4 rounded-xl bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 text-sm outline-none focus:border-teal-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-teal-500/70 mb-1 block">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GoalCategory)}
                disabled={!!linkedGoal}
                className="w-full h-12 px-3 rounded-xl bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 text-sm outline-none appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {(
                  [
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
                  ] as GoalCategory[]
                ).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-teal-500/70 mb-1 block">
                Frequency
              </label>
              <select
                value={frequency}
                onChange={(e) => setFreq(e.target.value as "daily" | "weekly")}
                className="w-full h-12 px-3 rounded-xl bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 text-sm outline-none appearance-none"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
          </div>

          {goals.filter((g) => g.status === "active").length > 0 && (
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-teal-500/70 mb-1 block">
                Link to Goal (optional)
              </label>
              <select
                value={linkedGoal}
                onChange={(e) => setLinked(e.target.value)}
                className="w-full h-12 px-3 rounded-xl bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 text-sm outline-none appearance-none"
              >
                <option value="">— none —</option>
                {goals
                  .filter((g) => g.status === "active")
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
              </select>
            </div>
          )}

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 rounded-xl bg-slate-100 dark:bg-teal-500/10 font-semibold text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-[2] h-12 rounded-xl bg-teal-500 text-white font-bold text-sm disabled:opacity-70"
            >
              {saving ? "Saving…" : "Add Habit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Week Heat Map ────────────────────────────────────────────────────────────

function WeekMap({ completed }: { completed: boolean[] }) {
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <div className="flex gap-1.5">
      {days.map((d, i) => (
        <div key={i} className="flex flex-col items-center gap-1">
          <div
            className={`w-6 h-6 rounded-md transition-all ${completed[i] ? "bg-teal-500 shadow-sm shadow-teal-500/40" : "bg-slate-200 dark:bg-slate-700/50"}`}
          />
          <span className="text-[9px] text-slate-400 font-bold">{d}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Habit Card ───────────────────────────────────────────────────────────────

function HabitCard({
  habit,
  completedToday,
  weekCompletion,
  linkedGoalTitle,
  onToggle,
  onDelete,
}: {
  habit: ReturnType<typeof useApp>["habits"][0];
  completedToday: boolean;
  weekCompletion: boolean[];
  linkedGoalTitle?: string;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const style = categoryStyles[habit.category];
  const rate = completionRate(habit);
  const streakAlive = habit.streak > 0;

  return (
    <div
      className={`rounded-2xl border overflow-hidden transition-all ${
        completedToday
          ? "bg-teal-500/10 border-teal-500/20"
          : "bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/50"
      }`}
    >
      <div className="p-4 flex items-center gap-4">
        {/* Check button */}
        <button
          onClick={onToggle}
          className={`flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center transition-all ${
            completedToday
              ? "bg-teal-500 text-white shadow-lg shadow-teal-500/30 scale-105"
              : "border-2 border-slate-300 dark:border-slate-600 hover:border-teal-500/50"
          }`}
        >
          {completedToday ? (
            <CheckCircle2 size={22} />
          ) : (
            <div className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-600" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4
              className={`font-semibold text-sm ${completedToday ? "line-through text-slate-400" : ""}`}
            >
              {habit.title}
            </h4>
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${style.bg} ${style.color}`}
            >
              {habit.category}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            <span className="text-[10px] text-slate-500 uppercase font-bold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
              {habit.frequency}
            </span>
            {/* Streak — fades to gray when broken */}
            <div
              className={`flex items-center gap-0.5 transition-opacity ${streakAlive ? "opacity-100" : "opacity-30"}`}
            >
              <Flame
                size={11}
                className={
                  streakAlive
                    ? "fill-orange-500 text-orange-500"
                    : "text-slate-400"
                }
              />
              <span
                className={`text-[11px] font-bold ${streakAlive ? "text-orange-500" : "text-slate-400"}`}
              >
                {habit.streak}
              </span>
            </div>
            <span className="text-[10px] text-teal-500 font-semibold">
              {rate}% (30d)
            </span>
            {/* Linked goal badge */}
            {linkedGoalTitle && (
              <span className="flex items-center gap-0.5 text-[10px] text-teal-400 font-semibold bg-teal-500/10 px-1.5 py-0.5 rounded-full max-w-[120px] truncate">
                <Link2 size={9} />
                {linkedGoalTitle}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="text-slate-400 p-1"
        >
          {expanded ? <CheckCircle2 size={16} /> : <Plus size={16} />}
        </button>
      </div>

      {expanded && (
        <div className="px-4 pb-4 border-t border-slate-100 dark:border-slate-700/30 pt-3 space-y-3">
          <WeekMap completed={weekCompletion} />
          {linkedGoalTitle && (
            <div className="flex items-center gap-1.5 text-xs text-teal-500/80 font-medium bg-teal-500/5 rounded-lg px-2.5 py-1.5">
              <Link2 size={12} />
              <span>
                Linked to goal: <strong>{linkedGoalTitle}</strong>
              </span>
            </div>
          )}
          <button
            onClick={onDelete}
            className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-500 font-semibold"
          >
            <X size={13} /> Remove habit
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Habit Tracker Page ───────────────────────────────────────────────────────

export default function HabitTracker() {
  const { habits, goals, toggleHabitToday, deleteHabit } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [reflectionPromptHabit, setReflectionPromptHabit] =
    useState<Habit | null>(null);
  const [restartRitualHabit, setRestartRitualHabit] = useState<Habit | null>(
    null,
  );

  const today = todayKey();
  const weekKeys = useMemo(() => currentWeekKeys(), []);

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archived),
    [habits],
  );

  const completedToday = useMemo(
    () => activeHabits.filter((h) => isCompletedOn(h, today)).length,
    [activeHabits, today],
  );

  // Build goal title lookup
  const goalMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const g of goals) map.set(g.id, g.title);
    return map;
  }, [goals]);

  // Group habits by category
  const grouped = useMemo(() => {
    const map = new Map<GoalCategory, typeof activeHabits>();
    for (const h of activeHabits) {
      const arr = map.get(h.category) ?? [];
      arr.push(h);
      map.set(h.category, arr);
    }
    return map;
  }, [activeHabits]);

  const pct = activeHabits.length
    ? Math.round((completedToday / activeHabits.length) * 100)
    : 0;

  const handleToggleHabit = async (habitId: string) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    // Toggle the habit
    await toggleHabitToday(habitId);

    // After toggling, check if it was just completed
    const isNowCompleted = !isCompletedOn(habit, today);
    if (isNowCompleted) {
      // Show reflection prompt after completion
      const updatedHabit = habits.find((h) => h.id === habitId);
      if (updatedHabit) {
        setReflectionPromptHabit(updatedHabit);
      }
    }
  };

  return (
    <div className="animate-in fade-in duration-500 min-h-full">
      {/* ── Header ── */}
      <header className="sticky top-0 z-10 bg-[#e2e8f0]/80 dark:bg-[#11211f]/80 backdrop-blur-md border-b border-[#e2e8f0] dark:border-[#14b8a6]/10 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="text-[#14b8a6]" size={24} />
          <h1 className="text-xl font-bold tracking-tight text-[#14b8a6]">
            Habits
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 font-semibold">
            {completedToday}/{activeHabits.length} today
          </span>
          <button
            onClick={() => setShowAdd(true)}
            className="bg-[#14b8a6]/10 hover:bg-[#14b8a6]/20 text-[#14b8a6] p-2 rounded-xl transition-colors"
          >
            <Plus size={20} />
          </button>
        </div>
      </header>

      {/* ── Progress Bar ── */}
      {activeHabits.length > 0 && (
        <div className="px-4 pt-4">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold">Daily Progress</span>
            <span className="font-bold text-teal-500">{pct}%</span>
          </div>
          <div className="h-2.5 bg-slate-200 dark:bg-slate-700/50 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      <main className="px-4 pt-6 pb-28 space-y-8 max-w-lg mx-auto">
        {activeHabits.length === 0 ? (
          <div className="text-center py-16">
            <Target
              size={52}
              className="mx-auto mb-4 text-slate-300 dark:text-slate-700"
            />
            <p className="text-slate-500 mb-4">
              No habits yet. Start tracking!
            </p>
            <button
              onClick={() => setShowAdd(true)}
              className="bg-teal-500 text-white font-bold px-5 py-2.5 rounded-xl"
            >
              Add First Habit
            </button>
          </div>
        ) : (
          Array.from(grouped.entries()).map(([cat, catHabits]) => (
            <div key={cat}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {cat}
                </h3>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${categoryStyles[cat].bg} ${categoryStyles[cat].color}`}
                >
                  {catHabits.filter((h) => isCompletedOn(h, today)).length}/
                  {catHabits.length}
                </span>
              </div>
              <div className="space-y-3">
                {catHabits.map((h) => (
                  <HabitCard
                    key={h.id}
                    habit={h}
                    completedToday={isCompletedOn(h, today)}
                    weekCompletion={weekKeys.map((k) => isCompletedOn(h, k))}
                    linkedGoalTitle={
                      h.linkedGoalId ? goalMap.get(h.linkedGoalId) : undefined
                    }
                    onToggle={() => handleToggleHabit(h.id)}
                    onDelete={() => deleteHabit(h.id)}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </main>

      {showAdd && <AddHabitModal onClose={() => setShowAdd(false)} />}

      {/* Reflection Prompt Modal */}
      {reflectionPromptHabit && (
        <ReflectionPrompt
          habitId={reflectionPromptHabit.id}
          habitTitle={reflectionPromptHabit.title}
          onComplete={() => {
            setReflectionPromptHabit(null);
            // Check if we should show restart ritual for any habit
            for (const h of habits) {
              if (shouldShowRestartRitual(h)) {
                setRestartRitualHabit(h);
                break;
              }
            }
          }}
        />
      )}

      {/* Restart Ritual Modal */}
      {restartRitualHabit && (
        <RestartRitual
          habit={restartRitualHabit}
          onClose={() => setRestartRitualHabit(null)}
          onComplete={() => setRestartRitualHabit(null)}
        />
      )}
    </div>
  );
}
