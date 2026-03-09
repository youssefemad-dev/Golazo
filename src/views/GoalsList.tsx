import {
  Target,
  Plus,
  Calendar,
  Repeat,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { useNavigate, useOutletContext } from "react-router-dom";

export default function GoalsList() {
  const navigate = useNavigate();
  const { openAddGoal } = useOutletContext<{ openAddGoal: () => void }>();

  return (
    <div className="animate-in fade-in duration-500 flex flex-col h-full bg-[#f8fafc]">
      <header className="sticky top-0 z-10 bg-[#e2e8f0]/80 dark:bg-[#11211f]/80 backdrop-blur-md border-b border-[#e2e8f0] dark:border-[#14b8a6]/10 px-4 py-4">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Target className="text-[#14b8a6]" size={28} />
            <h1 className="text-xl font-bold tracking-tight text-[#14b8a6]">
              Goals
            </h1>
          </div>
          <button
            onClick={openAddGoal}
            className="bg-[#14b8a6]/10 hover:bg-[#14b8a6]/20 text-[#14b8a6] p-2 rounded-lg transition-colors"
          >
            <Plus size={20} />
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-xl mx-auto pb-24">
        <div className="flex gap-2 p-4 overflow-x-auto no-scrollbar">
          {["All", "Health", "Career", "Learning", "Personal"].map((cat, i) => (
            <button
              key={cat}
              className={`flex h-9 shrink-0 items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors ${i === 0 ? "bg-teal-500 text-[#11211f]" : "bg-slate-200 dark:bg-teal-500/10 text-slate-700 dark:text-slate-300 hover:bg-teal-500/20"}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="px-4 space-y-4">
          <GoalCard
            category="Health"
            catColor="text-orange-500"
            catBg="bg-orange-500/10"
            catBorder="border-orange-500/20"
            title="Run a Marathon"
            progress={65}
            targetDate="Dec 2024"
            linkedHabits={4}
            onClick={() => navigate("/goal/marathon")}
          />
          <GoalCard
            category="Learning"
            catColor="text-blue-500"
            catBg="bg-blue-500/10"
            catBorder="border-blue-500/20"
            title="Master Swift UI"
            progress={30}
            targetDate="Oct 2024"
            linkedHabits={2}
            expanded={true}
            onClick={() => navigate("/goal/swift")}
          />
          <GoalCard
            category="Career"
            catColor="text-purple-500"
            catBg="bg-purple-500/10"
            catBorder="border-purple-500/20"
            title="Senior PM Promotion"
            progress={90}
            targetDate="Jul 2024"
            linkedHabits={3}
            onClick={() => navigate("/goal/pm")}
          />
        </div>
      </main>
    </div>
  );
}

function GoalCard({
  category,
  catColor,
  catBg,
  catBorder,
  title,
  progress,
  targetDate,
  linkedHabits,
  expanded = false,
  onClick,
}: {
  category: string;
  catColor: string;
  catBg: string;
  catBorder: string;
  title: string;
  progress: number;
  targetDate: string;
  linkedHabits: number;
  expanded?: boolean;
  onClick: () => void;
}) {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div
      className="bg-[#e2e8f0] dark:bg-[#14b8a6]/5 border border-[#e2e8f0] dark:border-[#14b8a6]/10 rounded-xl overflow-hidden shadow-sm hover:border-[#14b8a6]/30 transition-colors cursor-pointer"
      onClick={onClick}
    >
      <div className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div className="space-y-1">
            <span
              className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${catBg} ${catColor} border ${catBorder}`}
            >
              {category}
            </span>
            <h3 className="text-lg font-bold leading-tight">{title}</h3>
          </div>
          <div className="relative flex items-center justify-center w-14 h-14">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 56 56">
              <circle
                cx="28"
                cy="28"
                r="24"
                fill="transparent"
                className="stroke-slate-200 dark:stroke-teal-500/10"
                strokeWidth="4"
              />
              <circle
                cx="28"
                cy="28"
                r="24"
                fill="transparent"
                className="stroke-teal-500 transition-all duration-1000"
                strokeWidth="4"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-xs font-bold">{progress}%</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-y-2 gap-x-4 text-sm text-slate-500 dark:text-slate-400 mb-5">
          <div className="flex items-center gap-1.5">
            <Calendar size={14} />
            <span>Target: {targetDate}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Repeat size={14} />
            <span>{linkedHabits} Linked Habits</span>
          </div>
        </div>

        <div className="border-t border-slate-100 dark:border-teal-500/5 pt-4">
          {expanded ? (
            <>
              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 size={20} className="text-teal-500" />
                  <span className="text-sm line-through text-slate-400">
                    Complete basics course
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Circle
                    size={20}
                    className="text-slate-300 dark:text-teal-500/30"
                  />
                  <span className="text-sm">Build weather app clone</span>
                </div>
                <div className="flex items-center gap-3">
                  <Circle
                    size={20}
                    className="text-slate-300 dark:text-teal-500/30"
                  />
                  <span className="text-sm">
                    Understand Animations & Transitions
                  </span>
                </div>
              </div>
              <button
                className="w-full flex items-center justify-between group"
                onClick={(e) => {
                  e.stopPropagation();
                }}
              >
                <span className="text-sm font-semibold text-teal-500">
                  Collapse Stages
                </span>
                <ChevronUp
                  size={20}
                  className="text-teal-500 group-hover:-translate-y-0.5 transition-transform"
                />
              </button>
            </>
          ) : (
            <button
              className="w-full flex items-center justify-between group"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              <span className="text-sm font-semibold text-teal-500">
                View Stages (3/5)
              </span>
              <ChevronDown
                size={20}
                className="text-teal-500 group-hover:translate-y-0.5 transition-transform"
              />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
