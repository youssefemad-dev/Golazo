/**
 * goalUtils — pure helper functions for Goal and Milestone calculations.
 */

import type { Goal, Milestone, GoalCategory, Priority } from '../types';

/** Auto-calculate goal progress (0-100) from milestones. */
export function calculateProgress(milestones: Milestone[]): number {
  if (!milestones.length) return 0;
  const done = milestones.filter((m) => m.completed).length;
  return Math.round((done / milestones.length) * 100);
}

/** Reorder milestones array after a drag */
export function reorderMilestones(
  milestones: Milestone[],
  fromIdx: number,
  toIdx: number,
): Milestone[] {
  const copy = [...milestones];
  const [moved] = copy.splice(fromIdx, 1);
  copy.splice(toIdx, 0, moved);
  return copy.map((m, i) => ({ ...m, order: i }));
}

/** Returns true if goal deadline is within the next `days` days */
export function isDeadlineSoon(goal: Goal, days = 7): boolean {
  const diff =
    new Date(goal.targetDate).getTime() - Date.now();
  return diff > 0 && diff < days * 24 * 60 * 60 * 1000;
}

/** Returns true if the goal deadline has passed */
export function isOverdue(goal: Goal): boolean {
  return (
    goal.status !== 'completed' &&
    new Date(goal.targetDate).getTime() < Date.now()
  );
}

/** Category → Tailwind CSS colour tokens */
export const categoryStyles: Record<
  GoalCategory,
  { color: string; bg: string; border: string; hex: string }
> = {
  Health:        { color: 'text-rose-500',    bg: 'bg-rose-500/10',    border: 'border-rose-500/20',    hex: '#f43f5e' },
  Fitness:       { color: 'text-orange-500',  bg: 'bg-orange-500/10',  border: 'border-orange-500/20',  hex: '#f97316' },
  Career:        { color: 'text-violet-500',  bg: 'bg-violet-500/10',  border: 'border-violet-500/20',  hex: '#8b5cf6' },
  Finance:       { color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', hex: '#10b981' },
  Learning:      { color: 'text-blue-500',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20',    hex: '#3b82f6' },
  Personal:      { color: 'text-pink-500',    bg: 'bg-pink-500/10',    border: 'border-pink-500/20',    hex: '#ec4899' },
  Relationships: { color: 'text-red-400',     bg: 'bg-red-400/10',     border: 'border-red-400/20',     hex: '#f87171' },
  Creativity:    { color: 'text-amber-500',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   hex: '#f59e0b' },
  Religious:     { color: 'text-indigo-400',  bg: 'bg-indigo-400/10',  border: 'border-indigo-400/20',  hex: '#818cf8' },
  Other:         { color: 'text-teal-500',    bg: 'bg-teal-500/10',    border: 'border-teal-500/20',    hex: '#14b8a6' },
};

/** Priority → display info */
export const priorityMeta: Record<Priority, { label: string; color: string; dot: string }> = {
  low:      { label: 'Low',      color: 'text-slate-400',  dot: 'bg-slate-400' },
  medium:   { label: 'Medium',   color: 'text-blue-400',   dot: 'bg-blue-400' },
  high:     { label: 'High',     color: 'text-orange-400', dot: 'bg-orange-400' },
  critical: { label: 'Critical', color: 'text-rose-500',   dot: 'bg-rose-500' },
};
