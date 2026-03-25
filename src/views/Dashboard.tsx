import { memo, useMemo, useEffect } from "react";
import {
  Flame,
  Target,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Pencil,
  Trophy,
  Zap,
  Lightbulb,
  Rocket,
  LogOut,
} from "lucide-react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useNotify } from "../hooks/useNotify";
import { useApp } from "../contexts/AppContext";
import { categoryStyles, isDeadlineSoon, isOverdue } from "../utils/goalUtils";
import { todayKey, isCompletedOn } from "../utils/habitUtils";
import { calculateMomentum, type MomentumResult } from "../utils/momentumUtils";
import type { GoalCategory, ActivityEntry } from "../types";

// ─── Sub-components ───────────────────────────────────────────────────────────

const GoalMiniCard = memo(function GoalMiniCard({
  title,
  progress,
  category,
  onClick,
}: {
  title: string;
  progress: number;
  category: GoalCategory;
  onClick: () => void;
}) {
  const radius = 18;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (progress / 100) * circ;
  const style = categoryStyles[category];

  return (
    <div
      onClick={onClick}
      className="snap-start cursor-pointer min-w-[148px] bg-white dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/50 flex flex-col items-center gap-3 hover:border-teal-500/50 active:scale-95 transition-all"
    >
      <div className="relative w-14 h-14">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 40 40">
          <circle
            cx="20"
            cy="20"
            r={radius}
            fill="none"
            className="stroke-slate-100 dark:stroke-slate-700"
            strokeWidth="3.5"
          />
          <circle
            cx="20"
            cy="20"
            r={radius}
            fill="none"
            stroke={style.hex}
            strokeWidth="3.5"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-black">{progress}%</span>
        </div>
      </div>
      <p className="text-xs font-semibold text-center truncate w-full">
        {title}
      </p>
      <span
        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${style.bg} ${style.color}`}
      >
        {category}
      </span>
    </div>
  );
});

const HabitRow = memo(function HabitRow({
  title,
  streak,
  completed,
  onToggle,
}: {
  title: string;
  streak: number;
  completed: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
        completed
          ? "bg-teal-500/10 border-teal-500/20"
          : "bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/50"
      }`}
    >
      <button
        onClick={onToggle}
        className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all ${
          completed
            ? "bg-teal-500 text-white shadow-lg shadow-teal-500/30"
            : "border-2 border-slate-300 dark:border-slate-600 hover:border-teal-500/50"
        }`}
      >
        {completed && (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            className="w-4 h-4"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </button>
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-semibold truncate ${completed ? "line-through text-slate-400 dark:text-slate-500" : ""}`}
        >
          {title}
        </p>
        {streak > 0 && (
          <div className="flex items-center gap-1 mt-0.5">
            <Flame size={11} className="text-orange-500 fill-orange-500" />
            <span className="text-[10px] text-orange-500 font-bold">
              {streak} day streak
            </span>
          </div>
        )}
      </div>
    </div>
  );
});

type ActivityIconConfig = { icon: React.ReactNode; bg: string };
const ACTIVITY_ICONS: Record<ActivityEntry["type"], ActivityIconConfig> = {
  goal_created: {
    icon: <Target size={14} className="text-teal-500" />,
    bg: "bg-teal-500/10",
  },
  goal_completed: {
    icon: <Trophy size={14} className="text-amber-500" />,
    bg: "bg-amber-500/10",
  },
  goal_updated: {
    icon: <Pencil size={14} className="text-blue-400" />,
    bg: "bg-blue-400/10",
  },
  milestone_completed: {
    icon: <CheckCircle2 size={14} className="text-teal-500" />,
    bg: "bg-teal-500/10",
  },
  habit_completed: {
    icon: <Flame size={14} className="text-orange-500" />,
    bg: "bg-orange-500/10",
  },
  habit_created: {
    icon: <Lightbulb size={14} className="text-yellow-500" />,
    bg: "bg-yellow-500/10",
  },
  streak_achieved: {
    icon: <Zap size={14} className="text-violet-500" />,
    bg: "bg-violet-500/10",
  },
};

function ActivityRow({ entry }: { entry: ActivityEntry }) {
  const cfg = ACTIVITY_ICONS[entry.type];
  return (
    <div className="flex items-start gap-3">
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center ${cfg.bg}`}
      >
        {cfg.icon}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium truncate">{entry.title}</p>
        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
          {new Date(entry.timestamp).toLocaleString(undefined, {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const navigate = useNavigate();
  const notify = useNotify();
  const { openAddGoal } = useOutletContext<{ openAddGoal: () => void }>();
  const { user, logout } = useAuth();
  const {
    goals,
    habits,
    activity,
    toggleHabitToday,
    coachMessage,
    generateDailyCoachMessageIfNeeded,
  } = useApp();

  const today = todayKey();
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
      notify('Logged out successfully', 'success', 2000);
    } catch (error) {
      notify('Failed to logout. Please try again.', 'error', 3000);
      console.error('Logout failed:', error);
    }
  };

  const activeGoals = useMemo(
    () => goals.filter((g) => g.status === "active").slice(0, 6),
    [goals],
  );

  const todayHabits = useMemo(
    () => habits.filter((h) => !h.archived).slice(0, 6),
    [habits],
  );

  // Calculate momentum for top goal
  const todayMomentum = useMemo(() => {
    if (activeGoals.length > 0) {
      const topGoal = activeGoals[0];
      const linkedHabits = habits.filter((h) =>
        topGoal.linkedHabitIds?.includes(h.id),
      );
      const momentum: MomentumResult = calculateMomentum(topGoal, linkedHabits);
      return momentum.score;
    }
    return null;
  }, [activeGoals, habits]);

  // Generate coach message if needed
  useEffect(() => {
    generateDailyCoachMessageIfNeeded?.();
  }, [generateDailyCoachMessageIfNeeded]);

  const totalStreak = useMemo(
    () => habits.reduce((acc, h) => acc + h.streak, 0),
    [habits],
  );

  const completedToday = useMemo(
    () => todayHabits.filter((h) => isCompletedOn(h, today)).length,
    [todayHabits, today],
  );

  const urgentGoals = useMemo(
    () =>
      goals.filter(
        (g) =>
          g.status === "active" &&
          g.progress < 100 &&          // ← never flag a fully-complete goal
          (isDeadlineSoon(g) || isOverdue(g)),
      ),
    [goals],
  );

  const completedGoals = useMemo(
    () => goals.filter((g) => g.status === "completed").slice(0, 6),
    [goals],
  );

  return (
    <div className="animate-in fade-in duration-500 pb-4">
      {/* ── Header ── */}
      <header className="sticky top-0 z-30 px-4 py-3 flex items-center justify-between bg-[#f8fafc]/80 dark:bg-[#11211f]/80 backdrop-blur-md border-b border-slate-200/50 dark:border-teal-500/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-teal-500/30">
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.username || "U")}&background=0f766e&color=fff&bold=true`}
              alt="avatar"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-semibold">
              {greeting}
            </p>
            <h1 className="text-base font-bold leading-tight">
              {user?.username || "User"}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <div className="flex items-center gap-1.5 bg-teal-500/10 px-2.5 py-1.5 rounded-full border border-teal-500/20">
            <Flame size={13} className="text-teal-500 flex-shrink-0" />
            <span className="text-xs font-bold text-teal-500 whitespace-nowrap">
              {totalStreak}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="w-8 h-8 flex flex-shrink-0 items-center justify-center rounded-full bg-slate-200/50 dark:bg-slate-800/50 hover:bg-slate-300/50 dark:hover:bg-rose-500/20 text-slate-500 dark:text-slate-400 hover:text-rose-500 dark:hover:text-rose-500 transition-colors"
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <main className="px-5 space-y-8 pt-6">
        {/* ── Urgent Banner ── */}
        {urgentGoals.length > 0 && (
          <section className="bg-rose-500/10 border border-rose-500/20 rounded-2xl px-4 py-3 flex items-center gap-3">
            <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-rose-500/15 flex items-center justify-center">
              <AlertTriangle size={18} className="text-rose-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-rose-500">
                {urgentGoals.length} goal{urgentGoals.length > 1 ? "s" : ""}{" "}
                need{urgentGoals.length === 1 ? "s" : ""} attention
              </p>
              <p className="text-xs text-rose-400 truncate">
                {urgentGoals.map((g) => g.title).join(", ")}
              </p>
            </div>
            <button
              onClick={() => navigate("/goals")}
              className="text-rose-500"
            >
              <ChevronRight size={18} />
            </button>
          </section>
        )}

        {/* ── Stats Row ── */}
        <section className="grid grid-cols-3 gap-2">
          {(
            [
              {
                label: "Active Goals",
                value: activeGoals.length,
                icon: <Target size={18} className="text-teal-500" />,
              },
              {
                label: "Done Today",
                value: `${completedToday}/${todayHabits.length}`,
                icon: <CheckCircle2 size={18} className="text-teal-500" />,
              },
              {
                label: "Avg Progress",
                value: `${activeGoals.length ? Math.round(activeGoals.reduce((s, g) => s + g.progress, 0) / activeGoals.length) : 0}%`,
                icon: <TrendingUp size={18} className="text-teal-500" />,
              },
            ] as const
          ).map((s) => (
            <div
              key={s.label}
              className="bg-white dark:bg-slate-800/40 rounded-2xl p-2.5 text-center border border-slate-200 dark:border-slate-700/50"
            >
              <div className="flex justify-center">{s.icon}</div>
              <p className="text-lg font-black mt-1 leading-tight">{s.value}</p>
              <p className="text-[8px] uppercase tracking-wider text-slate-500 mt-0.5 leading-tight">
                {s.label}
              </p>
            </div>
          ))}
        </section>

        {/* ── AI Coach Message ── */}
        {coachMessage && (
          <section className="bg-gradient-to-r from-teal-500/10 to-emerald-500/10 border border-teal-500/20 rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-teal-500/20 flex items-center justify-center flex-shrink-0">
                <Lightbulb size={18} className="text-teal-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                  Daily Insight
                </p>
                <p className="text-sm mt-2 text-slate-900 dark:text-slate-100">
                  {coachMessage.content}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ── Top Goal Momentum ── */}
        {activeGoals.length > 0 && todayMomentum !== null && (
          <section className="bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700/50 p-5">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center">
                  <Rocket size={20} className="text-white" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Momentum Engine
                </p>
                <p className="text-base font-bold mt-1">
                  {activeGoals[0].title}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                  <span className="font-bold text-lg text-teal-500">
                    {todayMomentum}%
                  </span>{" "}
                  momentum
                  <br />
                  Keep this pace—you're moving forward! 🚀
                </p>
              </div>
              <button
                onClick={() => navigate(`/goal/${activeGoals[0].id}`)}
                className="text-teal-500 hover:text-teal-600 flex-shrink-0"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </section>
        )}

        {/* ── Active Goals ── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold">Active Goals</h2>
            <button
              onClick={() => navigate("/goals")}
              className="text-teal-500 text-xs font-semibold flex items-center gap-1"
            >
              View all <ChevronRight size={14} />
            </button>
          </div>
          {activeGoals.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
              <Target
                size={36}
                className="text-slate-300 dark:text-slate-600 mx-auto mb-3"
              />
              <p className="text-sm text-slate-500 mb-3">No active goals yet</p>
              <button
                onClick={openAddGoal}
                className="inline-flex items-center gap-2 bg-teal-500 text-white text-sm font-bold px-4 py-2 rounded-lg"
              >
                <Plus size={14} /> Add your first goal
              </button>
            </div>
          ) : (
            <div className="overflow-hidden -mx-5">
              <div className="flex gap-3 overflow-x-auto px-5 pb-2 snap-x no-scrollbar">
                {activeGoals.map((g) => (
                  <GoalMiniCard
                    key={g.id}
                    title={g.title}
                    progress={g.progress}
                    category={g.category}
                    onClick={() => navigate(`/goal/${g.id}`)}
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ── Completed Goals ── */}
        {completedGoals.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Trophy size={16} className="text-amber-500" />
                Completed Goals
              </h2>
              <button
                onClick={() => navigate("/goals")}
                className="text-teal-500 text-xs font-semibold flex items-center gap-1"
              >
                View all <ChevronRight size={14} />
              </button>
            </div>
            <div className="overflow-hidden -mx-5">
              <div className="flex gap-3 overflow-x-auto px-5 pb-2 snap-x no-scrollbar">
                {completedGoals.map((g) => {
                  const style = categoryStyles[g.category];
                  return (
                    <div
                      key={g.id}
                      onClick={() => navigate(`/goal/${g.id}`)}
                      className="snap-start cursor-pointer min-w-[148px] bg-white dark:bg-slate-800/50 p-4 rounded-2xl border border-amber-400/30 flex flex-col items-center gap-3 hover:border-amber-500/50 active:scale-95 transition-all relative overflow-hidden"
                    >
                      <div className="completed-goal-shimmer absolute inset-0 pointer-events-none" />
                      <div className="relative w-14 h-14 flex items-center justify-center">
                        <div className="w-14 h-14 rounded-full bg-amber-400/15 flex items-center justify-center border-2 border-amber-400/40">
                          <Trophy size={22} className="text-amber-500 animate-trophy-pop" />
                        </div>
                      </div>
                      <p className="text-xs font-semibold text-center truncate w-full">{g.title}</p>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${style.bg} ${style.color}`}>
                        {g.category}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold">Today's Habits</h2>
            <button
              onClick={() => navigate("/habits")}
              className="text-teal-500 text-xs font-semibold flex items-center gap-1"
            >
              See all <ChevronRight size={14} />
            </button>
          </div>
          {todayHabits.length === 0 ? (
            <div className="text-center py-6 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
              <p className="text-sm text-slate-500">No habits tracked yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayHabits.map((h) => (
                <HabitRow
                  key={h.id}
                  title={h.title}
                  streak={h.streak}
                  completed={isCompletedOn(h, today)}
                  onToggle={() => toggleHabitToday(h.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── Recent Activity ── */}
        {activity.length > 0 && (
          <section className="pb-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold">Recent Activity</h2>
              <TrendingUp size={16} className="text-teal-500" />
            </div>
            <div className="bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700/50 p-4 space-y-4">
              {activity.slice(0, 5).map((e) => (
                <ActivityRow key={e.id} entry={e} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
