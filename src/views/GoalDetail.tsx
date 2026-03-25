import { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Edit2, Plus, Trash2, MoreVertical,
  CheckCircle2, Calendar, Flag, Link2,
  ChevronUp, StickyNote, X, Flame, Sparkles, Trophy
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { categoryStyles, priorityMeta, isOverdue } from '../utils/goalUtils';
import type { GoalStatus } from '../types';
import AddEditGoalModal from '../modals/AddEditGoalModal';

// ─── Confetti Overlay ────────────────────────────────────────────────────────

const CONFETTI_COLORS = [
  '#14b8a6', '#f59e0b', '#8b5cf6', '#f43f5e', '#3b82f6', '#10b981', '#ec4899',
];

function ConfettiOverlay({ onDone }: { onDone: () => void }) {
  const particles = useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: 6 + Math.random() * 8,
      dur: 1.6 + Math.random() * 0.8,
      delay: Math.random() * 0.5,
      shape: i % 3 === 0 ? 'circle' : i % 3 === 1 ? 'square' : 'rect',
    })),
  [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  useEffect(() => {
    const t = setTimeout(onDone, 2800);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[200] overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="animate-confetti-fall absolute top-0"
          style={{
            left: `${p.x}%`,
            '--dur': `${p.dur}s`,
            animationDelay: `${p.delay}s`,
          } as React.CSSProperties}
        >
          <div
            style={{
              width:  p.shape === 'rect'   ? p.size * 2 : p.size,
              height: p.shape === 'circle' ? p.size      : p.size,
              backgroundColor: p.color,
              borderRadius: p.shape === 'circle' ? '50%' : p.shape === 'square' ? '2px' : '1px',
              opacity: 0.9,
            }}
          />
        </div>
      ))}
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function ProgressRing({ progress, hex }: { progress: number; hex: string }) {
  const r = 56;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;
  return (
    <div className="relative flex items-center justify-center">
      <svg className="w-36 h-36 sm:w-44 sm:h-44 -rotate-90" viewBox="0 0 128 128">
        <circle cx="64" cy="64" r={r} fill="transparent" strokeWidth="8" className="stroke-slate-200/50 dark:stroke-teal-500/10" />
        <circle cx="64" cy="64" r={r} fill="transparent" stroke={hex} strokeWidth="8"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          className="transition-all duration-1000 ease-out" />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl sm:text-4xl font-black">{progress}%</span>
        <span className="text-[9px] font-bold uppercase tracking-widest text-teal-500">Complete</span>
      </div>
    </div>
  );
}

// ─── Goal Detail ─────────────────────────────────────────────────────────────

export default function GoalDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { goals, habits, updateGoal, deleteGoal, addMilestone, toggleMilestone, deleteMilestone, addHabit } = useApp();

  const [showEdit, setShowEdit]           = useState(false);
  const [showMenu, setShowMenu]           = useState(false);
  const [newMilestone, setNewMilestone]   = useState('');
  const [addingMilestone, setAddingMilestone] = useState(false);
  const [showNotes, setShowNotes]         = useState(false);
  const [notesValue, setNotesValue]       = useState('');
  const [showConfetti, setShowConfetti]   = useState(false);
  const [celebratingId, setCelebratingId] = useState<string | null>(null);
  const [goalJustCompleted, setGoalJustCompleted] = useState(false);
  const celebrateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const goal = useMemo(() => goals.find((g) => g.id === id), [goals, id]);
  const linkedHabits = useMemo(
    () => habits.filter(
      (h) => (goal?.linkedHabitIds ?? []).includes(h.id) || h.linkedGoalId === goal?.id,
    ),
    [habits, goal],
  );

  if (!goal) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-slate-500 mb-4">Goal not found.</p>
        <button onClick={() => navigate('/goals')} className="text-teal-500 font-bold">← Back to Goals</button>
      </div>
    );
  }

  const sortedMilestones = [...goal.milestones].sort((a, b) => a.order - b.order);

  const style = categoryStyles[goal.category];
  const pri   = priorityMeta[goal.priority];
  const overdue = isOverdue(goal);

  const STATUS_OPTIONS: GoalStatus[] = ['active', 'paused', 'completed', 'archived'];

  const handleDeleteGoal = async () => {
    if (window.confirm(`Delete "${goal.title}"?`)) {
      await deleteGoal(goal.id);
      navigate('/goals');
    }
  };

  const handleAddMilestone = async () => {
    if (!newMilestone.trim()) return;
    await addMilestone(goal.id, newMilestone.trim());
    setNewMilestone('');
    setAddingMilestone(false);
  };

  const handleSaveNotes = async () => {
    await updateGoal(goal.id, { notes: notesValue });
    setShowNotes(false);
  };

  const handleToggleMilestone = async (mId: string, currentlyCompleted: boolean) => {
    if (!goal) return;

    // Optimistically predict post-toggle progress
    const willBeCompleted = !currentlyCompleted;
    const totalMs = goal.milestones.length;
    const doneMs  = goal.milestones.filter(m => m.completed).length;
    const projectedDone = willBeCompleted ? doneMs + 1 : doneMs - 1;
    const projectedProgress = totalMs > 0 ? Math.round((projectedDone / totalMs) * 100) : 0;

    await toggleMilestone(goal.id, mId);

    if (willBeCompleted) {
      // Celebrate milestone
      setCelebratingId(mId);
      setShowConfetti(true);
      if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
      celebrateTimeoutRef.current = setTimeout(() => setCelebratingId(null), 800);

      if (projectedProgress === 100) {
        // Goal is now fully complete!
        setGoalJustCompleted(true);
      } else if (linkedHabits.length > 0) {
        if (window.confirm('Milestone completed! 🎉\nWould you like to review or edit your linked habits?')) {
          navigate('/habits');
        }
      }
    }
  };

  const [isGeneratingHabits, setIsGeneratingHabits] = useState(false);
  const handleSuggestHabits = async () => {
    if (!goal) return;
    try {
      setIsGeneratingHabits(true);
      const puter = (window as any).puter;
      const uncompletedM = sortedMilestones.find(m => !m.completed);
      const prompt = `Goal: "${goal.title}"
Current milestone: "${uncompletedM?.title || 'None'}"
Suggest 3 daily habits to help me achieve this current milestone and overall goal.
Return STRICTLY a raw JSON array of strings. Example: ["Drink water", "Run 5k"]`;

      let responseText = await puter.ai.chat(prompt);
      if (typeof responseText !== 'string') {
          responseText = responseText?.message?.content || responseText?.text || responseText?.content || '';
          if (!responseText) responseText = JSON.stringify(responseText);
      }
      const arrayMatch = responseText.match(/\[([\s\S]*?)\]/);
      if (arrayMatch) responseText = arrayMatch[0];
      else responseText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();

      const suggestedHabits: string[] = JSON.parse(responseText);
      
      if (suggestedHabits && suggestedHabits.length > 0) {
        if (window.confirm(`AI Suggests:\n\n${suggestedHabits.map(h => '• ' + h).join('\n')}\n\nAdd these to your Habit Tracker?`)) {
            for (const title of suggestedHabits) {
                await addHabit({
                    title, category: goal.category, frequency: 'daily', linkedGoalId: goal.id
                });
            }
            alert('Habits added successfully!');
        }
      }
    } catch (err: any) {
        console.error(err);
        alert(`Failed to generate habits: ${err.message || err}`);
    } finally {
        setIsGeneratingHabits(false);
    }
  };

  return (
    <div className="animate-in fade-in duration-300 bg-[#f8fafc] dark:bg-[#11211f] min-h-screen pb-10">
      {/* ── Header ── */}
      <header className="sticky top-0 z-50 bg-[#f8fafc]/80 dark:bg-[#11211f]/80 backdrop-blur-md border-b border-slate-200/50 dark:border-[#14b8a6]/10 px-4 py-3 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-teal-500/10 transition-colors">
          <ArrowLeft className="text-[#14b8a6]" size={22} />
        </button>
        <h1 className="text-sm font-bold truncate max-w-[200px]">{goal.title}</h1>
        <div className="relative">
          <button onClick={() => setShowMenu(!showMenu)} className="p-2 rounded-xl hover:bg-teal-500/10 transition-colors">
            <MoreVertical className="text-[#14b8a6]" size={22} />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-full mt-1 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden w-44 z-50">
              <button onClick={() => { setShowEdit(true); setShowMenu(false); }} className="w-full flex items-center gap-2 px-4 py-3 text-sm hover:bg-slate-50 dark:hover:bg-slate-700">
                <Edit2 size={14} /> Edit Goal
              </button>
              <button onClick={() => { setShowNotes(true); setNotesValue(goal.notes || ''); setShowMenu(false); }} className="w-full flex items-center gap-2 px-4 py-3 text-sm hover:bg-slate-50 dark:hover:bg-slate-700">
                <StickyNote size={14} /> Notes
              </button>
              {STATUS_OPTIONS.filter(s => s !== goal.status).map((s) => (
                <button key={s} onClick={() => { updateGoal(goal.id, { status: s }); setShowMenu(false); }}
                  className="w-full flex items-center gap-2 px-4 py-3 text-sm capitalize hover:bg-slate-50 dark:hover:bg-slate-700">
                  <Flag size={14} /> Mark as {s}
                </button>
              ))}
              <button onClick={handleDeleteGoal} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-rose-500 hover:bg-rose-500/5">
                <Trash2 size={14} /> Delete Goal
              </button>
            </div>
          )}
        </div>
      </header>

      {showMenu && <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />}

      <main className="max-w-lg mx-auto px-4 py-6 space-y-8">

        {/* ── Progress Ring ── */}
        <section className="flex flex-col items-center gap-4 text-center">
          <ProgressRing progress={goal.progress} hex={style.hex} />
          <div className="space-y-1">
            <h2 className="text-xl font-bold">{goal.title}</h2>
            {goal.description && <p className="text-sm text-slate-500 dark:text-slate-400">{goal.description}</p>}
            <div className="flex items-center justify-center gap-3 flex-wrap mt-2">
              <span className={`text-xs font-bold px-2 py-0.5 rounded ${style.bg} ${style.color}`}>{goal.category}</span>
              <span className={`text-xs font-bold ${pri.color}`}>● {pri.label}</span>
              {overdue && <span className="text-xs font-bold text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded">Overdue</span>}
              <span className="text-xs text-slate-500 flex items-center gap-1"><Calendar size={11} /> {new Date(goal.targetDate).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Quick actions */}
          <div className="flex flex-col xs:flex-row gap-2 w-full">
            <button onClick={() => setShowEdit(true)}
              className="flex-1 bg-[#14b8a6] text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-[#14b8a6]/20 hover:opacity-90 active:scale-95 transition-all text-sm">
              <Edit2 size={15} /> Edit Goal
            </button>
            <button onClick={() => setAddingMilestone(!addingMilestone)}
              className="flex-1 border border-[#14b8a6]/30 text-[#14b8a6] font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-[#14b8a6]/5 active:scale-95 transition-all text-sm">
              <Plus size={15} /> Add Milestone
            </button>
          </div>
        </section>

        {/* ── Milestones ── */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold">
              Milestones
              <span className="ml-2 text-teal-500 text-sm font-normal">
                {goal.milestones.filter(m => m.completed).length}/{goal.milestones.length}
              </span>
            </h3>
            <button onClick={() => setAddingMilestone(!addingMilestone)}
              className="text-teal-500 hover:bg-teal-500/10 rounded-lg p-1 transition-colors">
              {addingMilestone ? <ChevronUp size={18} /> : <Plus size={18} />}
            </button>
          </div>

          {/* Milestone Segmented Progress Bar */}
          {sortedMilestones.length > 0 && (
            <div className="flex gap-1 h-2 w-full rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800">
              {sortedMilestones.map((m) => (
                <div key={m.id} className={`flex-1 h-full ${m.completed ? 'bg-teal-500' : 'bg-transparent'}`} />
              ))}
            </div>
          )}

          {addingMilestone && (
            <div className="flex gap-2">
              <input
                autoFocus
                type="text"
                value={newMilestone}
                onChange={(e) => setNewMilestone(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAddMilestone(); if (e.key === 'Escape') setAddingMilestone(false); }}
                placeholder="New milestone title…"
                className="flex-1 h-10 px-3 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-teal-500/30 text-sm outline-none focus:border-teal-500 transition-colors"
              />
              <button onClick={handleAddMilestone}
                className="bg-teal-500 text-white px-3 rounded-xl font-bold text-sm hover:opacity-90">
                Add
              </button>
              <button onClick={() => setAddingMilestone(false)} className="p-2 text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
          )}

          {goal.milestones.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4 italic">No milestones yet — add one above!</p>
          ) : (
            <div className="relative pl-7 space-y-4 before:content-[''] before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-0.5 before:bg-teal-500/20">
              {[...goal.milestones].sort((a, b) => a.order - b.order).map((m) => {
                const firstInc = goal.milestones.findIndex(x => !x.completed);
                const idx = goal.milestones.indexOf(m);
                const isCurrent = !m.completed && idx === firstInc;
                return (
                  <div key={m.id} className="relative group flex items-start gap-3">
                    <button
                      onClick={() => handleToggleMilestone(m.id, m.completed)}
                      className={`absolute -left-[27px] top-0.5 w-[14px] h-[14px] rounded-full ring-[3px] ring-[#f8fafc] dark:ring-[#11211f] transition-all flex-shrink-0 cursor-pointer z-10 hover:scale-125 ${
                        m.completed ? 'bg-[#14b8a6]' : isCurrent ? 'bg-amber-400' : 'bg-slate-300 dark:bg-slate-600'
                      } ${celebratingId === m.id ? 'animate-milestone-bounce' : ''}`}
                    />
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${m.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>{m.title}</p>
                      {m.dueDate && <p className="text-[10px] text-slate-400 mt-0.5">Due {new Date(m.dueDate).toLocaleDateString()}</p>}
                    </div>
                    <button onClick={() => deleteMilestone(goal.id, m.id)}
                      className="opacity-0 group-hover:opacity-100 text-rose-400 hover:text-rose-500 transition-opacity p-1">
                      <X size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ── Linked Habits ── */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold flex items-center gap-2">
              <Link2 size={16} className="text-teal-500" /> Linked Habits
            </h3>
            <button
              onClick={handleSuggestHabits}
              disabled={isGeneratingHabits}
              className="cursor-pointer flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold bg-[#14b8a6]/10 text-[#14b8a6] px-2.5 py-1.5 rounded-lg hover:bg-[#14b8a6]/20 transition-colors disabled:opacity-50"
            >
              <Sparkles size={12} className={isGeneratingHabits ? 'animate-pulse' : ''} />
              {isGeneratingHabits ? 'AI...' : 'AI Suggest'}
            </button>
          </div>
          
          {linkedHabits.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-2 italic border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">No habits linked yet. Use AI to suggest some!</p>
          ) : (
            linkedHabits.map((h) => (
              <div key={h.id} className="flex items-center gap-3 bg-white dark:bg-teal-500/5 border border-slate-200 dark:border-teal-500/10 rounded-xl p-3">
                <CheckCircle2 size={18} className={`flex-shrink-0 ${h.streak > 0 ? 'text-teal-500' : 'text-slate-400'}`} />
                <div className="flex-1">
                  <p className="text-sm font-semibold">{h.title}</p>
                  <div className="flex items-center gap-1 text-xs text-orange-500 font-medium">
                    <Flame size={12} className="text-orange-500" /> {h.streak}-day streak
                  </div>
                </div>
              </div>
            ))
          )}
        </section>

          {/* ── Notes ── */}
        {goal.notes && (
          <section className="space-y-2">
            <h3 className="text-base font-bold flex items-center gap-2">
              <StickyNote size={16} className="text-teal-500" /> Notes
            </h3>
            <div className="bg-white dark:bg-teal-500/5 border border-slate-200 dark:border-teal-500/10 rounded-xl p-4">
              <p className="text-sm whitespace-pre-wrap text-slate-600 dark:text-slate-300">{goal.notes}</p>
            </div>
          </section>
        )}
      </main>

      {/* ── Edit Modal ── */}
      {showEdit && <AddEditGoalModal onClose={() => setShowEdit(false)} initialGoal={goal} />}

      {/* ── Confetti Overlay (milestone celebration) ── */}
      {showConfetti && (
        <ConfettiOverlay onDone={() => setShowConfetti(false)} />
      )}

      {/* ── Goal Completed Banner ── */}
      {goalJustCompleted && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setGoalJustCompleted(false)}>
          <div
            className="bg-white dark:bg-[#1a2e2c] rounded-3xl p-8 mx-6 text-center shadow-2xl max-w-sm w-full animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-20 h-20 rounded-full bg-amber-400/20 border-2 border-amber-400/50 flex items-center justify-center mx-auto mb-5 animate-celebrate-glow">
              <Trophy size={38} className="text-amber-500 animate-trophy-pop" />
            </div>
            <h2 className="text-2xl font-black mb-2">Goal Complete! 🎉</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
              You crushed every milestone for <span className="font-bold text-teal-500">{goal.title}</span>. Incredible work!
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => { setGoalJustCompleted(false); navigate('/goals'); }}
                className="flex-1 py-3 rounded-xl bg-teal-500 text-white font-bold hover:opacity-90 transition-opacity"
              >
                View All Goals
              </button>
              <button
                onClick={() => setGoalJustCompleted(false)}
                className="flex-1 py-3 rounded-xl bg-slate-100 dark:bg-teal-500/10 font-semibold"
              >
                Stay Here
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Notes Modal ── */}
      {showNotes && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white dark:bg-[#1a2e2c] rounded-t-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Goal Notes</h3>
              <button onClick={() => setShowNotes(false)}><X size={22} /></button>
            </div>
            <textarea
              value={notesValue}
              onChange={(e) => setNotesValue(e.target.value)}
              rows={6}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 text-sm outline-none focus:border-teal-500 resize-none"
              placeholder="Write notes about this goal…"
            />
            <div className="flex gap-3">
              <button onClick={() => setShowNotes(false)} className="flex-1 py-3 rounded-xl bg-slate-100 dark:bg-teal-500/10 font-semibold">Cancel</button>
              <button onClick={handleSaveNotes} className="flex-[2] py-3 rounded-xl bg-teal-500 text-white font-bold">Save Notes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
