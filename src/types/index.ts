// ============================================================
// Core domain types for the Golazo application
// ============================================================

// --- Shared ---

export type Priority = "low" | "medium" | "high" | "critical";
export type GoalCategory =
  | "Health"
  | "Fitness"
  | "Career"
  | "Finance"
  | "Learning"
  | "Personal"
  | "Relationships"
  | "Creativity"
  | "Religious"
  | "Other";
export type GoalType =
  | "outcome"
  | "process"
  | "learning"
  | "habit-based"
  | "religious";
export type GoalStatus = "active" | "completed" | "paused" | "archived";
export type HabitFrequency = "daily" | "weekly" | "custom";

// --- Milestone ---

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: string; // ISO date string
  dueDate?: string; // ISO date string
  order: number;
  notes?: string;
}

// --- Momentum Score ---

export interface MomentumSnapshot {
  date: string; // YYYY-MM-DD
  score: number; // 0-100+
  consistencyBonus: number; // % bonus from streak
  velocityBonus: number; // % bonus from velocity
  baseProgress: number; // % from habit completions
}

export interface MomentumHistory {
  goalId: string;
  snapshots: MomentumSnapshot[];
}

// --- Goal ---

export interface Goal {
  id: string;
  title: string;
  description?: string;
  category: GoalCategory;
  type: GoalType;
  priority: Priority;
  status: GoalStatus;
  targetDate: string; // ISO date string
  timeframe?: string;
  progress: number; // 0-100, auto-calculated from milestones
  milestones: Milestone[];
  linkedHabitIds: string[];
  notes?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  // Momentum Engine fields
  momentumScore?: number; // Current momentum (0-100+)
  projectedCompletionDate?: string; // ISO date when goal will be 100% at current pace
  momentumConfidence?: number; // 0-100, confidence in projection
  missedDays?: number; // Track consecutive missed days for gentle restart
  // Identity Journal
  futureLetterGeneratedAt?: string; // Last letter generation date
  futureLetterContent?: string; // AI-generated letter
}

// --- Habit Completion Log ---

export interface HabitLog {
  date: string; // YYYY-MM-DD
  completed: boolean;
  note?: string;
}

// --- Habit ---

export interface Habit {
  id: string;
  title: string;
  description?: string;
  category: GoalCategory;
  frequency: HabitFrequency;
  /** For 'weekly' or 'custom': which days of week (0=Sun … 6=Sat) */
  targetDays?: number[];
  linkedGoalId?: string;
  icon?: string;
  color?: string;
  streak: number;
  longestStreak: number;
  logs: HabitLog[]; // Completion log entries
  createdAt: string;
  updatedAt: string;
  archived: boolean;
  // Momentum tracking
  sevenDayStreak?: number; // For consistency bonus calculation
  missedConsecutiveDays?: number; // Track missed days for restart ritual
}

// --- Journal Entry ---

export interface JournalEntry {
  id: string;
  habitId: string;
  habitTitle: string;
  date: string; // YYYY-MM-DD
  feeling: "energized" | "proud" | "neutral" | "tired" | "motivated";
  note?: string;
  createdAt: string;
}

// --- AI Coach Message ---

export interface CoachMessage {
  id: string;
  content: string;
  type: "insight" | "suggestion" | "celebration" | "restart";
  generatedAt: string; // ISO date string (daily key YYYY-MM-DD)
}

// --- Yearly Report ---

export interface YearlyReport {
  id: string;
  year: number;
  generatedAt: string; // ISO date
  summary: string; // AI-generated year summary
  topHabits: string[]; // Top 5 habit IDs
  momentumHighlights: string[]; // Key momentum moments from year
  goalsSummary: {
    completed: number;
    inProgress: number;
    paused: number;
  };
  pdfUrl?: string; // URL to generated PDF
}

// --- Todo ---

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

// --- Activity Feed ---

export type ActivityType =
  | "goal_created"
  | "goal_completed"
  | "goal_updated"
  | "milestone_completed"
  | "habit_completed"
  | "habit_created"
  | "streak_achieved";

export interface ActivityEntry {
  id: string;
  type: ActivityType;
  title: string;
  subtitle?: string;
  entityId: string; // goalId | habitId
  timestamp: string; // ISO date string
}

// --- App Data (persisted as one JSON blob) ---

export interface AppData {
  version: number;
  goals: Goal[];
  habits: Habit[];
  todos: Todo[];
  activity: ActivityEntry[];
  journal: JournalEntry[];
  coachMessage?: CoachMessage;
  // New fields for advanced features
  momentumHistories?: MomentumHistory[]; // One per goal
  yearlyReports?: YearlyReport[];
}

// --- Context types (exported convenience) ---

export type GoalInput = Omit<
  Goal,
  "id" | "createdAt" | "updatedAt" | "progress"
>;
export type HabitInput = Omit<
  Habit,
  | "id"
  | "createdAt"
  | "updatedAt"
  | "streak"
  | "longestStreak"
  | "logs"
  | "archived"
>;
