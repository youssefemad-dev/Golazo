import { useMemo, useState } from 'react';
import { BarChart2, TrendingUp, Award, Flame, Target, CheckCircle2, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { completionRate, currentWeekKeys, isCompletedOn, todayKey } from '../utils/habitUtils';
import { categoryStyles } from '../utils/goalUtils';
import type { GoalCategory, Habit } from '../types';

// ─────────────────────────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
  sub,
  color = 'text-teal-500',
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
}) {
  return (
    <div className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-3 sm:p-4 flex items-center gap-3">
      <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center bg-teal-500/10 flex-shrink-0 ${color}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xl sm:text-2xl font-black leading-none">{value}</p>
        <p className="text-[10px] font-semibold text-slate-500 mt-0.5 truncate">{label}</p>
        {sub && <p className="text-[9px] text-teal-500 font-semibold mt-0.5 truncate">{sub}</p>}
      </div>
    </div>
  );
}

function CategoryProgress({ category, count, completed, total }: {
  category: GoalCategory; count: number; completed: number; total: number;
}) {
  const style = categoryStyles[category];
  const pct = total ? Math.round((completed / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2 py-0.5 rounded ${style.bg} ${style.color}`}>{category}</span>
          <span className="text-xs text-slate-500">{count} goal{count !== 1 ? 's' : ''}</span>
        </div>
        <span className="text-xs font-bold">{pct}%</span>
      </div>
      <div className="h-2 bg-slate-200 dark:bg-slate-700/50 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: style.hex }}
        />
      </div>
    </div>
  );
}

// ─── Month Overview Calendar ──────────────────────────────────────────────────

function MonthOverview({ habits }: { habits: Habit[] }) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  const monthLabel = viewDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const prevMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  const nextMonth = () => {
    const next = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
    if (next <= new Date(today.getFullYear(), today.getMonth(), 1)) setViewDate(next);
  };
  const isCurrentMonth = viewDate.getMonth() === today.getMonth() && viewDate.getFullYear() === today.getFullYear();

  // Build array of day cells for the grid
  const cells = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Shift so week starts Monday
    const startPad = (firstDay + 6) % 7;
    const result: { day: number | null; key: string | null }[] = [];
    for (let i = 0; i < startPad; i++) result.push({ day: null, key: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      result.push({ day: d, key });
    }
    return result;
  }, [viewDate]);

  // For each day, compute completion ratio
  const getIntensity = (key: string | null): number => {
    if (!key || habits.length === 0) return 0;
    const done = habits.filter(h => isCompletedOn(h, key)).length;
    return habits.length > 0 ? done / habits.length : 0;
  };

  const intensityClass = (ratio: number, key: string | null): string => {
    if (!key) return '';
    const todayKey = today.toISOString().slice(0, 10);
    const isFuture = key > todayKey;
    if (isFuture) return 'bg-slate-100 dark:bg-slate-800/30 opacity-30';
    if (ratio === 0) return 'bg-slate-200 dark:bg-slate-700/40';
    if (ratio < 0.34) return 'bg-teal-200 dark:bg-teal-900/60';
    if (ratio < 0.67) return 'bg-teal-400 dark:bg-teal-700';
    return 'bg-teal-500 shadow-sm shadow-teal-500/30';
  };

  const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <section className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar size={16} className="text-teal-500" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Month Overview</h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-teal-500/10 transition-colors">
            <ChevronLeft size={16} className="text-slate-400" />
          </button>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 min-w-[100px] text-center">{monthLabel}</span>
          <button
            onClick={nextMonth}
            disabled={isCurrentMonth}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-teal-500/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight size={16} className="text-slate-400" />
          </button>
        </div>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {dayLabels.map((d, i) => (
          <div key={i} className="text-center text-[9px] font-bold text-slate-400 uppercase">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, i) => {
          if (!cell.key) return <div key={i} className="aspect-square" />;
          const ratio = getIntensity(cell.key);
          const todayStr = today.toISOString().slice(0, 10);
          const isToday = cell.key === todayStr;
          return (
            <div
              key={cell.key}
              title={cell.key}
              className={`aspect-square rounded-md flex items-center justify-center transition-all ${intensityClass(ratio, cell.key)} ${
                isToday ? 'ring-2 ring-teal-500 ring-offset-1 dark:ring-offset-slate-800' : ''
              }`}
            >
              <span className={`text-[9px] font-bold ${
                cell.key > todayStr ? 'text-slate-300 dark:text-slate-600' :
                ratio > 0.5 ? 'text-white' : 'text-slate-500 dark:text-slate-400'
              }`}>{cell.day}</span>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-2 mt-3">
        <span className="text-[9px] text-slate-400 font-medium">Less</span>
        {['bg-slate-200 dark:bg-slate-700/40', 'bg-teal-200 dark:bg-teal-900/60', 'bg-teal-400 dark:bg-teal-700', 'bg-teal-500'].map((cls, i) => (
          <div key={i} className={`w-3 h-3 rounded-sm ${cls}`} />
        ))}
        <span className="text-[9px] text-slate-400 font-medium">More</span>
      </div>
    </section>
  );
}

// ─── Analytics Page ───────────────────────────────────────────────────────────

export default function Analytics() {
  const { goals, habits } = useApp();
  const today = todayKey();
  const weekKeys = useMemo(() => currentWeekKeys(), []);

  // ── Goal stats ─────────────────────────────────────────────────────────────
  const activeGoals    = useMemo(() => goals.filter((g) => g.status === 'active'), [goals]);
  const completedGoals = useMemo(() => goals.filter((g) => g.status === 'completed'), [goals]);
  const avgProgress    = useMemo(() =>
    activeGoals.length ? Math.round(activeGoals.reduce((s, g) => s + g.progress, 0) / activeGoals.length) : 0,
    [activeGoals],
  );

  // Goals by category
  const byCategory = useMemo(() => {
    const map = new Map<GoalCategory, { count: number; completed: number; total: number }>();
    for (const g of goals) {
      const cur = map.get(g.category) ?? { count: 0, completed: 0, total: 0 };
      cur.count++;
      cur.total += g.progress;
      if (g.status === 'completed') cur.completed++;
      map.set(g.category, cur);
    }
    return Array.from(map.entries());
  }, [goals]);

  // ── Habit stats ────────────────────────────────────────────────────────────
  const activeHabits = useMemo(() => habits.filter((h) => !h.archived), [habits]);
  const totalStreak  = useMemo(() => activeHabits.reduce((s, h) => s + h.streak, 0), [activeHabits]);
  const bestStreak   = useMemo(() => Math.max(0, ...activeHabits.map((h) => h.longestStreak)), [activeHabits]);
  const todayDone    = useMemo(() => activeHabits.filter((h) => isCompletedOn(h, today)).length, [activeHabits, today]);

  // Weekly habit completion heatmap
  const weeklyData = useMemo(() =>
    weekKeys.map((k) => ({
      key: k,
      label: new Date(k + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short' }),
      done: activeHabits.filter((h) => isCompletedOn(h, k)).length,
      total: activeHabits.length,
    })),
    [weekKeys, activeHabits],
  );

  // 30-day completion rates for each habit
  const habitRates = useMemo(() =>
    [...activeHabits].sort((a, b) => completionRate(b) - completionRate(a)).slice(0, 5),
    [activeHabits],
  );

  // Upcoming goal deadlines (next 30 days)
  const upcomingDeadlines = useMemo(() => {
    const now = new Date();
    const future = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    return activeGoals
      .filter(g => {
        const d = new Date(g.targetDate);
        return d >= now && d <= future;
      })
      .sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime())
      .slice(0, 4);
  }, [activeGoals]);

  return (
    <div className="animate-in fade-in duration-500">
      <header className="sticky top-0 z-10 bg-[#e2e8f0]/80 dark:bg-[#11211f]/80 backdrop-blur-md border-b border-[#e2e8f0] dark:border-[#14b8a6]/10 px-4 py-4 flex items-center gap-2">
        <BarChart2 className="text-[#14b8a6]" size={24} />
        <h1 className="text-xl font-bold tracking-tight text-[#14b8a6]">Analytics</h1>
      </header>

      <main className="px-4 pt-6 pb-28 space-y-8 max-w-lg mx-auto">

        {/* ── Goal Stats ── */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Goals Overview</h2>
          <div className="grid grid-cols-2 gap-3">
            <StatCard icon={<Target size={22} />}      label="Active Goals"    value={activeGoals.length} />
            <StatCard icon={<Award size={22} />}        label="Completed"       value={completedGoals.length} color="text-amber-500" />
            <StatCard icon={<TrendingUp size={22} />}   label="Avg Progress"    value={`${avgProgress}%`} sub="across active goals" />
            <StatCard icon={<CheckCircle2 size={22} />} label="Total Milestones" value={goals.reduce((s, g) => s + g.milestones.length, 0)} />
          </div>
        </section>

        {/* ── Upcoming Deadlines ── */}
        {upcomingDeadlines.length > 0 && (
          <section className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Upcoming Deadlines (30 days)</h2>
            {upcomingDeadlines.map(g => {
              const daysLeft = Math.ceil((new Date(g.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
              const style = categoryStyles[g.category];
              return (
                <div key={g.id} className="flex items-center gap-3">
                  <div className={`w-2 h-8 rounded-full flex-shrink-0`} style={{ backgroundColor: style.hex }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{g.title}</p>
                    <div className="h-1.5 bg-slate-100 dark:bg-slate-700/50 rounded-full mt-1 overflow-hidden">
                      <div className="h-full bg-teal-500 rounded-full" style={{ width: `${g.progress}%` }} />
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-xs font-black ${daysLeft <= 7 ? 'text-rose-500' : 'text-slate-600 dark:text-slate-300'}`}>
                      {daysLeft}d
                    </p>
                    <p className="text-[9px] text-slate-400">left</p>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* ── Category breakdown ── */}
        {byCategory.length > 0 && (
          <section className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Progress by Category</h2>
            {byCategory.map(([cat, { count, completed, total }]) => (
              <CategoryProgress key={cat} category={cat} count={count} completed={completed} total={total} />
            ))}
          </section>
        )}

        {/* ── Habit stats ── */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Habit Overview</h2>
          <div className="grid grid-cols-2 gap-3">
            <StatCard icon={<Flame size={22} />}        label="Combined Streak"  value={totalStreak} color="text-orange-500" sub="days total" />
            <StatCard icon={<Award size={22} />}         label="Personal Best"    value={`${bestStreak}d`} color="text-amber-500" />
            <StatCard icon={<CheckCircle2 size={22} />}  label="Done Today"       value={`${todayDone}/${activeHabits.length}`} />
            <StatCard icon={<BarChart2 size={22} />}     label="Habits Tracked"   value={activeHabits.length} />
          </div>
        </section>

        {/* ── Month Overview ── */}
        {activeHabits.length > 0 && <MonthOverview habits={activeHabits} />}

        {/* ── Weekly heatmap ── */}
        {activeHabits.length > 0 && (
          <section className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">This Week</h2>
            <div className="flex gap-1 sm:gap-2 justify-between">
              {weeklyData.map(({ key, label, done, total }) => {
                const pct = total ? done / total : 0;
                return (
                  <div key={key} className="flex flex-col items-center gap-1 flex-1 min-w-0">
                    <div className="relative w-full h-16 sm:h-20 bg-slate-100 dark:bg-slate-700/50 rounded-lg overflow-hidden">
                      <div
                        className="absolute bottom-0 left-0 right-0 bg-teal-500 rounded-lg transition-all duration-700"
                        style={{ height: `${pct * 100}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-bold text-slate-500 truncate w-full text-center">{label}</span>
                    <span className="text-[8px] text-teal-500 font-semibold">{done}/{total}</span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Top habits ── */}
        {habitRates.length > 0 && (
          <section className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Top Habits (30 days)</h2>
            {habitRates.map((h) => {
              const rate = completionRate(h);
              const style = categoryStyles[h.category];
              return (
                <div key={h.id} className="space-y-1">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full flex-shrink-0`} style={{ backgroundColor: style.hex }} />
                      <span className="text-sm font-semibold truncate max-w-[180px]">{h.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {h.streak > 0 && (
                        <div className="flex items-center gap-0.5 text-orange-500">
                          <Flame size={10} className="fill-orange-500" />
                          <span className="text-[10px] font-bold">{h.streak}</span>
                        </div>
                      )}
                      <span className="text-xs font-bold text-teal-500">{rate}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-slate-200 dark:bg-slate-700/50 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-500 rounded-full transition-all duration-700" style={{ width: `${rate}%` }} />
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {goals.length === 0 && habits.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            <BarChart2 size={52} className="mx-auto mb-4 opacity-20" />
            <p>Start tracking goals and habits to see your analytics.</p>
          </div>
        )}
      </main>
    </div>
  );
}
