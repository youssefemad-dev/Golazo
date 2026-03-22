import { useState, useEffect } from 'react';
import { X, Sparkles, Plus, Trash2, ArrowDown, ArrowRight, ArrowUp, Flame as FlameIcon } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import type { Goal, GoalInput, GoalCategory, GoalType, Priority } from '../types';

interface Props {
  onClose: () => void;
  initialGoal?: Goal; // if provided → edit mode
}

const CATEGORIES: GoalCategory[] = [
  'Health', 'Fitness', 'Career', 'Finance', 'Learning', 'Personal', 'Relationships', 'Creativity', 'Religious', 'Other',
];
const TYPES: { value: GoalType; label: string }[] = [
  { value: 'outcome',   label: 'Outcome — achieve a specific result' },
  { value: 'process',   label: 'Process — build a consistent practice' },
  { value: 'learning',  label: 'Learning — acquire knowledge or skill' },
  { value: 'habit-based', label: 'Habit-based — defined by daily habits' },
  { value: 'religious', label: 'Religious — faith, spiritual growth' },
];
const PRIORITIES: { value: Priority; label: string; icon: React.ReactNode; color: string }[] = [
  { value: 'low',      label: 'Low',      icon: <ArrowDown  size={12} />, color: 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300' },
  { value: 'medium',   label: 'Medium',   icon: <ArrowRight size={12} />, color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' },
  { value: 'high',     label: 'High',     icon: <ArrowUp    size={12} />, color: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400' },
  { value: 'critical', label: 'Critical', icon: <FlameIcon  size={12} />, color: 'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400' },
];

export default function AddEditGoalModal({ onClose, initialGoal }: Props) {
  const { addGoal, updateGoal } = useApp();
  const isEdit = !!initialGoal;

  // ── Form state ─────────────────────────────────────────────────────────────
  const [title,       setTitle]       = useState(initialGoal?.title       ?? '');
  const [description, setDesc]        = useState(initialGoal?.description ?? '');
  const [category,    setCategory]    = useState<GoalCategory>(initialGoal?.category   ?? 'Health');
  const [type,        setType]        = useState<GoalType>(initialGoal?.type        ?? 'outcome');
  const [priority,    setPriority]    = useState<Priority>(initialGoal?.priority     ?? 'medium');
  const [targetDate,  setTargetDate]  = useState(initialGoal?.targetDate  ?? '');
  const [timeframe,   setTimeframe]   = useState(initialGoal?.timeframe   ?? '');
  const [milestones,  setMilestones]  = useState<{ title: string; completed: boolean }[]>(
    initialGoal?.milestones.map((m) => ({ title: m.title, completed: m.completed })) ?? [{ title: '', completed: false }],
  );
  const [saving,      setSaving]      = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Autofocus first input
  useEffect(() => {
    const el = document.getElementById('goal-title-input');
    el?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !targetDate) return;
    setSaving(true);

    const validMilestones = milestones
      .filter((m) => m.title.trim())
      .map((m, idx) => ({
        id: crypto.randomUUID(),
        title: m.title.trim(),
        completed: m.completed,
        order: idx,
      }));

    try {
      if (isEdit && initialGoal) {
        await updateGoal(initialGoal.id, {
          title: title.trim(),
          description,
          category,
          type,
          priority,
          targetDate,
          timeframe,
          milestones: validMilestones,
        });
      } else {
        const input: GoalInput = {
          title: title.trim(),
          description,
          category,
          type,
          priority,
          status: 'active',
          targetDate,
          timeframe,
          milestones: validMilestones,
          linkedHabitIds: [],
          tags: [],
        };
        await addGoal(input);
      }
      onClose();
    } catch (err) {
      console.error('Failed to save goal:', err);
      // Wait a moment and then close to not block the user, or show an error
      setSaving(false);
    }
  };

  // ── AI Milestone Generation ────────────────────────────────────────────────
  const handleSuggestMilestones = async () => {
    if (!title.trim()) {
      alert('Please enter a Goal Title first so the AI knows what to suggest.');
      return;
    }

    try {
      setIsGenerating(true);
      const puter = (window as any).puter;
      if (!puter || !puter.ai) {
        throw new Error('Puter AI is not available. Ensure you are signed in and connected.');
      }

      const prompt = `I am creating a personal goal in my productivity app. 
Goal Title: "${title}"
${description ? `Description: "${description}"` : ''}
${timeframe ? `Timeframe: "${timeframe}"` : ''}

Please suggest 3 to 5 clear, actionable milestones to achieve this goal. 
Reply STRICTLY with a raw JSON array of strings. Do not include markdown codeblocks, just the array itself.
Example response: ["Milestone 1", "Milestone 2", "Milestone 3"]`;

      const response = await puter.ai.chat(prompt);
      console.log('Puter AI Raw Response:', response);

      // puter.ai.chat can return an object { message: { content: string } } or directly a string.
      let responseText = '';
      if (typeof response === 'string') {
        responseText = response;
      } else if (response && typeof response === 'object') {
        responseText = response.message?.content || response.text || response.content || '';
        if (!responseText) responseText = JSON.stringify(response);
      }

      console.log('Extracted AI Text:', responseText);

      // Extract the first JSON array from the response using Regex (handles markdown/prose wrappers)
      const arrayMatch = responseText.match(/\[([\s\S]*?)\]/);
      if (arrayMatch) {
        responseText = arrayMatch[0];
      } else {
        responseText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
      }

      const suggestions: string[] = JSON.parse(responseText);
      
      if (Array.isArray(suggestions) && suggestions.length > 0) {
        setMilestones(suggestions.map((m) => ({ title: m, completed: false })));
      }
    } catch (err: any) {
      console.error('AI Suggestion error:', err);
      alert(`Failed to generate milestones: ${err.message || err}. Please try again or create them manually.`);
    } finally {
      setIsGenerating(false);
    }
  };

  // ── Milestone helpers ──────────────────────────────────────────────────────
  const addMs  = () => setMilestones([...milestones, { title: '', completed: false }]);
  const setMs  = (i: number, v: string) => setMilestones(milestones.map((m, idx) => idx === i ? { ...m, title: v } : m));
  const remMs  = (i: number) => setMilestones(milestones.filter((_, idx) => idx !== i));

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full sm:max-w-lg bg-white dark:bg-[#1a2e2c] rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden border-t sm:border border-slate-200 dark:border-teal-500/20 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">

        {/* Drag indicator */}
        <div className="flex h-5 w-full items-center justify-center">
          <div className="h-1 w-10 rounded-full bg-slate-300 dark:bg-teal-500/30 mt-2" />
        </div>

        {/* Header */}
        <div className="px-6 py-3 flex justify-between items-center border-b border-slate-100 dark:border-teal-500/10">
          <h2 className="text-xl font-bold">{isEdit ? 'Edit Goal' : 'New Goal'}</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-teal-500/10 transition-colors">
            <X size={22} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 max-h-[80dvh] overflow-y-auto">

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-teal-500/70">Goal Title *</label>
            <input
              id="goal-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="What do you want to achieve?"
              className="w-full h-12 px-4 rounded-xl bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-base placeholder-slate-400 outline-none transition-all"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-teal-500/70">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDesc(e.target.value)}
              rows={2}
              placeholder="Describe your goal in more detail…"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-sm placeholder-slate-400 outline-none resize-none transition-all"
            />
          </div>

          {/* Category + Target Date */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-teal-500/70">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as GoalCategory)}
                className="w-full h-12 px-3 rounded-xl bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 focus:border-teal-500 text-sm outline-none appearance-none">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-teal-500/70">Target Date *</label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                required
                min={new Date().toISOString().slice(0, 10)}
                className="w-full h-12 px-3 rounded-xl bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 focus:border-teal-500 text-sm outline-none transition-all"
              />
            </div>
          </div>

          {/* Goal Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-teal-500/70">Goal Type</label>
            <select value={type} onChange={(e) => setType(e.target.value as GoalType)}
              className="w-full h-12 px-3 rounded-xl bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 focus:border-teal-500 text-sm outline-none appearance-none">
              {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          {/* Priority + Timeframe */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-teal-500/70">Priority</label>
              <div className="grid grid-cols-2 gap-1.5">
                {PRIORITIES.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setPriority(p.value)}
                    className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-bold border-2 transition-all ${
                      priority === p.value ? 'border-teal-500 ring-1 ring-teal-500/40' : 'border-transparent'
                    } ${p.color}`}
                  >
                    {p.icon} {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-teal-500/70">Timeframe</label>
              <input
                type="text"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                placeholder="e.g. 6 months"
                className="w-full h-12 px-3 rounded-xl bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 focus:border-teal-500 text-sm outline-none transition-all"
              />
            </div>
          </div>

          {/* AI suggestion placeholder */}
          <button
            type="button"
            onClick={handleSuggestMilestones}
            disabled={isGenerating || !title.trim()}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border-2 border-dashed border-teal-500/40 text-teal-500 hover:bg-teal-500/5 transition-colors text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles size={16} className={isGenerating ? 'animate-pulse' : ''} /> 
            {isGenerating ? 'Generating...' : 'AI Suggest Milestones'}
          </button>

          {/* Milestones */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-teal-500/70">Milestones</label>
              <button type="button" onClick={addMs} className="text-teal-500 hover:underline text-xs font-bold flex items-center gap-1">
                <Plus size={14} /> Add
              </button>
            </div>
            <div className="space-y-2">
              {milestones.map((m, i) => (
                <div key={i} className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-teal-500/10 border border-slate-100 dark:border-teal-500/20">
                  <span className="w-6 h-6 rounded-full bg-teal-500/20 text-teal-500 flex items-center justify-center font-black text-xs flex-shrink-0">
                    {i + 1}
                  </span>
                  <input
                    type="text"
                    value={m.title}
                    onChange={(e) => setMs(i, e.target.value)}
                    placeholder="Milestone description…"
                    className="flex-1 bg-transparent text-sm outline-none placeholder-slate-400"
                  />
                  <button type="button" onClick={() => remMs(i)} className="text-slate-400 hover:text-rose-500 transition-colors p-1">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 border-t border-slate-100 dark:border-teal-500/10 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 h-12 rounded-xl bg-slate-100 dark:bg-teal-500/10 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-200 dark:hover:bg-teal-500/20 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving || !title.trim() || !targetDate}
              className="flex-[2] h-12 rounded-xl bg-teal-500 text-white font-bold shadow-lg shadow-teal-500/25 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed">
              {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Goal'}
            </button>
          </div>
        </form>

        {/* Background glows */}
        <div className="absolute -top-16 -right-16 w-40 h-40 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />
      </div>
    </div>
  );
}
