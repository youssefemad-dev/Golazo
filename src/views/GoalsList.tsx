import { memo, useMemo, useState } from 'react';
import {
  Target, Plus, Calendar, Repeat, ChevronDown, ChevronUp,
  Trash2, CheckCircle2, Circle, Search, Trophy, ChevronRight,
} from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { categoryStyles, priorityMeta, isOverdue, isDeadlineSoon } from '../utils/goalUtils';
import type { Goal, GoalCategory } from '../types';

type FilterCategory = GoalCategory | 'All';

// ─── Shared Goal Card ─────────────────────────────────────────────────────────

const GoalCard = memo(function GoalCard({
  goal,
  onClick,
  onDelete,
}: {
  goal: Goal;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const style   = categoryStyles[goal.category];
  const pri     = priorityMeta[goal.priority];
  const radius  = 22;
  const circ    = 2 * Math.PI * radius;
  const offset  = circ - (goal.progress / 100) * circ;
  const overdue = isOverdue(goal);
  const soon    = isDeadlineSoon(goal);

  return (
    <div
      className={`bg-white dark:bg-[#14b8a6]/5 border rounded-2xl overflow-hidden shadow-sm transition-all cursor-pointer
        ${overdue ? 'border-rose-500/40' : 'border-slate-200 dark:border-[#14b8a6]/10 hover:border-[#14b8a6]/30'}`}
      onClick={onClick}
    >
      <div className="p-5">
        {/* Header row */}
        <div className="flex justify-between items-start mb-3">
          <div className="space-y-1 flex-1 min-w-0 pr-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${style.bg} ${style.color} border ${style.border}`}>
                {goal.category}
              </span>
              <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${pri.color}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${pri.dot}`} />
                {pri.label}
              </span>
              {overdue && goal.progress < 100 && <span className="text-[10px] font-bold text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded">Overdue</span>}
              {soon && !overdue && <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">Due Soon</span>}
            </div>
            <h3 className="text-base font-bold leading-tight line-clamp-2">{goal.title}</h3>
            {goal.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{goal.description}</p>
            )}
          </div>
          {/* Progress ring */}
          <div className="relative flex-shrink-0 w-14 h-14">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r={radius} fill="transparent" className="stroke-slate-200 dark:stroke-teal-500/10" strokeWidth="4" />
              <circle cx="24" cy="24" r={radius} fill="transparent" stroke={style.hex} strokeWidth="4"
                strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
                className="transition-all duration-700 ease-out" />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xs font-black">{goal.progress}%</span>
          </div>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mb-4">
          <div className="flex items-center gap-1"><Calendar size={12} /> {new Date(goal.targetDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</div>
          <div className="flex items-center gap-1"><Repeat size={12} /> {goal.milestones.length} milestone{goal.milestones.length !== 1 ? 's' : ''}</div>
          {goal.linkedHabitIds.length > 0 && (
            <div className="flex items-center gap-1">🔗 {goal.linkedHabitIds.length} habit{goal.linkedHabitIds.length !== 1 ? 's' : ''}</div>
          )}
        </div>

        {/* Progress bar */}
        <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700/50 rounded-full overflow-hidden mb-4">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{ width: `${goal.progress}%`, backgroundColor: style.hex }}
          />
        </div>

        {/* Expand / collapse milestones */}
        <div className="border-t border-slate-100 dark:border-teal-500/5 pt-3">
          {expanded && goal.milestones.length > 0 ? (
            <>
              <div className="space-y-2 mb-3">
                {goal.milestones.slice(0, 5).map((m) => (
                  <div key={m.id} className="flex items-center gap-2">
                    {m.completed
                      ? <CheckCircle2 size={16} className="text-teal-500 flex-shrink-0" />
                      : <Circle size={16} className="text-slate-300 dark:text-teal-500/30 flex-shrink-0" />}
                    <span className={`text-xs ${m.completed ? 'line-through text-slate-400' : ''}`}>{m.title}</span>
                  </div>
                ))}
                {goal.milestones.length > 5 && (
                  <p className="text-xs text-teal-500">+{goal.milestones.length - 5} more</p>
                )}
              </div>
              <button
                className="w-full flex items-center justify-between text-teal-500"
                onClick={(e) => { e.stopPropagation(); setExpanded(false); }}
              >
                <span className="text-xs font-semibold">Collapse</span>
                <ChevronUp size={16} />
              </button>
            </>
          ) : (
            <button
              className="w-full flex items-center justify-between text-teal-500"
              onClick={(e) => { e.stopPropagation(); setExpanded(true); }}
            >
              <span className="text-xs font-semibold">
                {goal.milestones.length > 0
                  ? `${goal.milestones.filter(m => m.completed).length}/${goal.milestones.length} milestones`
                  : 'No milestones yet'}
              </span>
              <ChevronDown size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Delete bar */}
      <button
        onClick={onDelete}
        className="w-full flex items-center justify-center gap-2 py-2.5 border-t border-slate-100 dark:border-teal-500/5 text-xs font-semibold text-rose-400 hover:bg-rose-500/5 transition-colors"
      >
        <Trash2 size={13} /> Delete Goal
      </button>
    </div>
  );
});

// ─── Completed Goal Card ──────────────────────────────────────────────────────

const CompletedGoalCard = memo(function CompletedGoalCard({
  goal,
  onClick,
  onDelete,
}: {
  goal: Goal;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
}) {
  const style = categoryStyles[goal.category];
  const completedCount = goal.milestones.filter(m => m.completed).length;

  return (
    <div
      className="bg-white dark:bg-[#14b8a6]/5 border border-amber-400/25 rounded-2xl overflow-hidden shadow-sm transition-all cursor-pointer hover:border-amber-400/50 relative animate-fade-up"
      onClick={onClick}
    >
      {/* Shimmer overlay */}
      <div className="completed-goal-shimmer absolute inset-0 pointer-events-none rounded-2xl" />

      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div className="space-y-1 flex-1 min-w-0 pr-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${style.bg} ${style.color} border ${style.border}`}>
                {goal.category}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">
                🏆 Completed
              </span>
            </div>
            <h3 className="text-base font-bold leading-tight line-clamp-2">{goal.title}</h3>
            {goal.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{goal.description}</p>
            )}
          </div>
          {/* Trophy icon with glow */}
          <div className="flex-shrink-0 w-14 h-14 bg-amber-400/15 rounded-full flex items-center justify-center border-2 border-amber-400/40 animate-celebrate-glow">
            <Trophy size={22} className="text-amber-500" />
          </div>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mb-3">
          <div className="flex items-center gap-1"><Calendar size={12} /> {new Date(goal.targetDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</div>
          <div className="flex items-center gap-1"><CheckCircle2 size={12} className="text-teal-500" /> {completedCount}/{goal.milestones.length} milestones</div>
        </div>

        {/* Full green progress bar */}
        <div className="h-1.5 w-full bg-amber-200/40 dark:bg-amber-500/10 rounded-full overflow-hidden">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-teal-400 to-amber-400 transition-all duration-700" />
        </div>
      </div>

      {/* Delete bar */}
      <button
        onClick={onDelete}
        className="w-full flex items-center justify-center gap-2 py-2.5 border-t border-amber-100/50 dark:border-amber-500/5 text-xs font-semibold text-rose-400 hover:bg-rose-500/5 transition-colors"
      >
        <Trash2 size={13} /> Delete Goal
      </button>
    </div>
  );
});

// ─── Goals List Page ──────────────────────────────────────────────────────────

const CATEGORIES: FilterCategory[] = ['All', 'Health', 'Fitness', 'Career', 'Finance', 'Learning', 'Personal', 'Relationships', 'Creativity', 'Other'];

export default function GoalsList() {
  const navigate = useNavigate();
  const { openAddGoal } = useOutletContext<{ openAddGoal: () => void }>();
  const { goals, deleteGoal } = useApp();

  const [filterCat, setFilterCat]       = useState<FilterCategory>('All');
  const [search, setSearch]             = useState('');
  const [showCompleted, setShowCompleted] = useState(true);

  // Active goals (non-completed) with category + search filter
  const activeFiltered = useMemo(() => {
    return goals
      .filter((g) => g.status !== 'completed')
      .filter((g) => filterCat === 'All' || g.category === filterCat)
      .filter((g) =>
        search === '' ||
        g.title.toLowerCase().includes(search.toLowerCase()) ||
        g.description?.toLowerCase().includes(search.toLowerCase()),
      );
  }, [goals, filterCat, search]);

  // Completed goals with category + search filter
  const completedFiltered = useMemo(() => {
    return goals
      .filter((g) => g.status === 'completed')
      .filter((g) => filterCat === 'All' || g.category === filterCat)
      .filter((g) =>
        search === '' ||
        g.title.toLowerCase().includes(search.toLowerCase()) ||
        g.description?.toLowerCase().includes(search.toLowerCase()),
      );
  }, [goals, filterCat, search]);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Delete this goal?')) await deleteGoal(id);
  };

  const totalShown = activeFiltered.length + completedFiltered.length;

  return (
    <div className="animate-in fade-in duration-500 flex flex-col min-h-full">
      {/* ── Header ── */}
      <header className="sticky top-0 z-10 bg-[#e2e8f0]/80 dark:bg-[#11211f]/80 backdrop-blur-md border-b border-[#e2e8f0] dark:border-[#14b8a6]/10 px-4 py-4">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="text-[#14b8a6]" size={26} />
            <h1 className="text-xl font-bold tracking-tight text-[#14b8a6]">Goals</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">{totalShown} goal{totalShown !== 1 ? 's' : ''}</span>
            <button
              onClick={openAddGoal}
              className="bg-[#14b8a6]/10 hover:bg-[#14b8a6]/20 text-[#14b8a6] p-2 rounded-xl transition-colors"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-xl mx-auto w-full pb-24">
        {/* ── Search ── */}
        <div className="px-4 pt-4 pb-1">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search goals…"
              className="w-full pl-9 pr-4 h-10 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 text-sm outline-none focus:border-teal-500/50 transition-colors"
            />
          </div>
        </div>

        {/* ── Category chips ── */}
        <div className="flex gap-2 px-4 py-3 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className={`flex-shrink-0 h-8 px-4 rounded-full text-xs font-semibold transition-colors ${
                filterCat === cat
                  ? 'bg-teal-500 text-white'
                  : 'bg-slate-200 dark:bg-teal-500/10 text-slate-600 dark:text-slate-300 hover:bg-teal-500/20'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ── Active / In-Progress Goals ── */}
        <div className="px-4 space-y-4">
          {activeFiltered.length === 0 && completedFiltered.length === 0 ? (
            <div className="text-center py-14">
              <Target size={52} className="mx-auto mb-4 text-slate-300 dark:text-slate-700" />
              <p className="text-slate-500 mb-4">
                {goals.length === 0 ? 'No goals yet. Start your journey!' : 'No goals match your filters.'}
              </p>
              {goals.length === 0 && (
                <button onClick={openAddGoal} className="bg-teal-500 text-white font-bold px-5 py-2.5 rounded-xl">
                  Add First Goal
                </button>
              )}
            </div>
          ) : (
            <>
              {activeFiltered.length > 0 && (
                <div className="space-y-4">
                  {activeFiltered.map((g) => (
                    <GoalCard
                      key={g.id}
                      goal={g}
                      onClick={() => navigate(`/goal/${g.id}`)}
                      onDelete={(e) => handleDelete(e, g.id)}
                    />
                  ))}
                </div>
              )}

              {/* ── Completed Goals Section ── */}
              {completedFiltered.length > 0 && (
                <div className="pt-4">
                  {/* Divider with toggle */}
                  <button
                    onClick={() => setShowCompleted((v) => !v)}
                    className="w-full flex items-center gap-3 mb-4 group"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-amber-400/15 flex items-center justify-center border border-amber-400/30">
                        <Trophy size={16} className="text-amber-500" />
                      </div>
                      <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                        Completed Goals ({completedFiltered.length})
                      </span>
                    </div>
                    <div className="flex-1 h-px bg-amber-200/50 dark:bg-amber-500/10" />
                    {showCompleted
                      ? <ChevronUp size={16} className="text-amber-500 flex-shrink-0" />
                      : <ChevronRight size={16} className="text-amber-500 flex-shrink-0" />
                    }
                  </button>

                  {showCompleted && (
                    <div className="space-y-4">
                      {completedFiltered.map((g) => (
                        <CompletedGoalCard
                          key={g.id}
                          goal={g}
                          onClick={() => navigate(`/goal/${g.id}`)}
                          onDelete={(e) => handleDelete(e, g.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
