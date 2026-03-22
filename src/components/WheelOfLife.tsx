/**
 * WheelOfLife.tsx
 *
 * Radar/spider chart showing balance across goal categories.
 * Each axis = one category (Health, Career, Finance, etc.)
 * Radius = average momentum in that category (0-100)
 *
 * Helps users see where they're imbalanced:
 * - Spiky wheel = focused but unbalanced
 * - Round wheel = balanced life
 */

import type { Goal, GoalCategory } from "../types";
import { calculateMomentum, type MomentumResult } from "../utils/momentumUtils";
import type { Habit } from "../types";

interface WheelOfLifeProps {
  goals: Goal[];
  habits: Habit[];
  size?: number;
}

const CATEGORIES: GoalCategory[] = [
  "Health",
  "Fitness",
  "Career",
  "Finance",
  "Learning",
  "Relationships",
];

const CATEGORY_COLORS: Record<GoalCategory, string> = {
  Health: "#f43f5e",
  Fitness: "#f97316",
  Career: "#8b5cf6",
  Finance: "#10b981",
  Learning: "#3b82f6",
  Personal: "#f59e0b",
  Relationships: "#ec4899",
  Creativity: "#06b6d4",
  Religious: "#6366f1",
  Other: "#94a3b8",
};

export function WheelOfLife({ goals, habits, size = 300 }: WheelOfLifeProps) {
  const center = size / 2;
  const radius = size / 3;
  const levels = 5; // 0, 20, 40, 60, 80, 100

  // Calculate momentum for each category
  const categoryScores = new Map<GoalCategory, number[]>();

  CATEGORIES.forEach((cat) => {
    const catGoals = goals.filter(
      (g) => g.category === cat && g.status === "active",
    );
    const scores = catGoals.map((g) => {
      const linkedHabits = habits.filter((h) =>
        g.linkedHabitIds?.includes(h.id),
      );
      const momentum = calculateMomentum(g, linkedHabits);
      return (momentum as MomentumResult).score;
    });

    categoryScores.set(cat, scores.length > 0 ? scores : [0]);
  });

  // Average momentum per category
  const avgScores = new Map<GoalCategory, number>();
  categoryScores.forEach((scores, cat) => {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    avgScores.set(cat, Math.min(100, avg)); // Cap at 100
  });

  // Calculate polygon points
  const angleSlice = (Math.PI * 2) / CATEGORIES.length;
  const getPoint = (category: GoalCategory, score: number) => {
    const idx = CATEGORIES.indexOf(category);
    const angle = angleSlice * idx - Math.PI / 2;
    const r = (score / 100) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return [x, y];
  };

  const polygonPoints = CATEGORIES.map((cat) => {
    const score = avgScores.get(cat) || 0;
    return getPoint(cat, score);
  })
    .map((p) => p.join(","))
    .join(" ");

  // Label positions (outer ring)
  interface LabelPoint {
    cat: GoalCategory;
    x: number;
    y: number;
  }

  const labels: LabelPoint[] = CATEGORIES.map((cat) => {
    const idx = CATEGORIES.indexOf(cat);
    const angle = angleSlice * idx - Math.PI / 2;
    const r = radius + 40;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { cat, x, y };
  });

  // Determine if wheel is balanced (std dev analysis)
  const scores = Array.from(avgScores.values());
  const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
  const variance =
    scores.reduce((sum, s) => sum + Math.pow(s - avgScore, 2), 0) /
    scores.length;
  const stdDev = Math.sqrt(variance);
  const isBalanced = stdDev < 15; // Low variance = balanced

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Title */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900">Wheel of Life</h2>
        <p
          className={`text-sm mt-1 ${
            isBalanced ? "text-emerald-600" : "text-amber-600"
          }`}
        >
          {isBalanced
            ? "✓ Your life is well balanced"
            : "⚠ Some areas need more attention"}
        </p>
      </div>

      {/* SVG Radar Chart */}
      <svg width={size} height={size} className="drop-shadow-md">
        {/* Background grid levels */}
        {Array.from({ length: levels + 1 }).map((_, i) => {
          const levelRadius = (radius / levels) * i;

          return (
            <g key={`level-${i}`}>
              {/* Grid circles */}
              <circle
                cx={center}
                cy={center}
                r={levelRadius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="1"
                opacity="0.5"
              />
              {/* Level labels */}
              {i > 0 && (
                <text
                  x={center + levelRadius + 5}
                  y={center - 5}
                  className="text-xs fill-slate-400"
                  textAnchor="start"
                >
                  {(100 / levels) * i}
                </text>
              )}
            </g>
          );
        })}

        {/* Radial axes */}
        {CATEGORIES.map((cat) => {
          const [x, y] = getPoint(cat, 100);
          return (
            <line
              key={`axis-${cat}`}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="#cbd5e1"
              strokeWidth="1"
            />
          );
        })}

        {/* Main polygon (user's wheel) */}
        <polygon
          points={polygonPoints}
          fill={isBalanced ? "#10b98133" : "#f39c1233"}
          stroke={isBalanced ? "#10b981" : "#f39c12"}
          strokeWidth="2"
        />

        {/* Category labels */}
        {labels.map(({ cat, x, y }) => {
          const score = avgScores.get(cat) || 0;
          const color = CATEGORY_COLORS[cat];
          return (
            <g key={`label-${cat}`}>
              {/* Dot */}
              <circle cx={x} cy={y} r="5" fill={color} opacity="0.8" />
              {/* Label */}
              <text
                x={x}
                y={y + 20}
                textAnchor="middle"
                className="text-xs font-semibold fill-slate-700"
              >
                {cat}
              </text>
              {/* Score */}
              <text
                x={x}
                y={y + 32}
                textAnchor="middle"
                className="text-xs fill-slate-500"
              >
                {Math.round(score)}%
              </text>
            </g>
          );
        })}
      </svg>

      {/* Statistics */}
      <div className="mt-6 w-full max-w-xs grid grid-cols-2 gap-4">
        <div className="bg-slate-50 rounded-lg p-3 text-center border border-slate-200">
          <div className="text-2xl font-bold text-slate-900">
            {Math.round(avgScore)}%
          </div>
          <p className="text-xs text-slate-600">Average Momentum</p>
        </div>
        <div className="bg-slate-50 rounded-lg p-3 text-center border border-slate-200">
          <div className="text-2xl font-bold text-slate-900">
            {Math.round(stdDev)}
          </div>
          <p className="text-xs text-slate-600">Balance Score</p>
        </div>
      </div>

      {/* Interpretation */}
      <div className="mt-4 text-center text-sm text-slate-600 max-w-xs">
        {isBalanced ? (
          <p>
            {
              "Great job! You're making meaningful progress across all areas of life. 🌟"
            }
          </p>
        ) : scores.some((s) => s < 10) ? (
          <p>
            {
              "Consider adding habits to neglected areas. Even 5 minutes counts! 🌱"
            }
          </p>
        ) : (
          <p>
            {
              "Your focus is strong, but don't forget about other life areas. Balance is key! ⚖️"
            }
          </p>
        )}
      </div>
    </div>
  );
}
