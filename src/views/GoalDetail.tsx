import {
  ArrowLeft,
  MoreVertical,
  Edit2,
  Plus,
  Activity,
  Droplet,
  CheckCircle2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function GoalDetail() {
  // const { id } = useParams();
  const navigate = useNavigate();

  return (
    <div className="animate-in slide-in-from-right duration-300 bg-[#f8fafc] dark:bg-[#11211f] min-h-screen pb-24">
      <header className="sticky top-0 z-50 bg-[#e2e8f0]/80 dark:bg-[#11211f]/80 backdrop-blur-md border-b border-[#e2e8f0] dark:border-[#14b8a6]/10 px-4 py-4 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center justify-center p-2 rounded-lg hover:bg-[#14b8a6]/10 transition-colors"
        >
          <ArrowLeft className="text-[#14b8a6]" size={24} />
        </button>
        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Goal Detail
        </h1>
        <button className="flex items-center justify-center p-2 rounded-lg hover:bg-[#14b8a6]/10 transition-colors">
          <MoreVertical className="text-[#14b8a6]" size={24} />
        </button>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-8">
        <section className="flex flex-col items-center text-center space-y-6">
          <div className="relative flex items-center justify-center">
            <svg className="w-48 h-48 -rotate-90">
              <circle
                cx="96"
                cy="96"
                r="80"
                fill="transparent"
                className="stroke-teal-500/10"
                strokeWidth="10"
              />
              <circle
                cx="96"
                cy="96"
                r="80"
                fill="transparent"
                className="stroke-teal-500"
                strokeWidth="10"
                strokeDasharray="502.6"
                strokeDashoffset="150"
                strokeLinecap="round"
              />
              <circle
                cx="96"
                cy="96"
                r="80"
                fill="transparent"
                className="stroke-amber-400"
                strokeWidth="4"
                strokeDasharray="502.6"
                strokeDashoffset="400"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-black text-slate-900 dark:text-slate-100">
                70%
              </span>
              <span className="text-xs font-medium uppercase tracking-widest text-teal-500">
                Complete
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Marathon Finisher
            </h2>
            <p className="text-teal-500 italic font-medium">
              "The only limit is the one you set yourself."
            </p>
          </div>

          <div className="flex gap-3 w-full">
            <button className="flex-1 bg-[#14b8a6] text-[#11211f] font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-[#14b8a6]/20 hover:bg-[#14b8a6]/80 transition-colors">
              <Edit2 size={16} /> Edit Goal
            </button>
            <button className="flex-1 border border-[#14b8a6]/30 text-[#14b8a6] font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-[#14b8a6]/5 transition-colors">
              <Plus size={16} /> Add Habit
            </button>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">Progress History</h3>
            <span className="text-xs text-teal-500 font-semibold">
              +12% this week
            </span>
          </div>
          <div className="bg-[#e2e8f0] border border-[#e2e8f0] rounded-2xl p-4 h-32 flex items-end gap-1">
            <div className="flex-1 bg-[#14b8a6]/20 rounded-t h-1/4"></div>
            <div className="flex-1 bg-[#14b8a6]/30 rounded-t h-2/4"></div>
            <div className="flex-1 bg-[#14b8a6]/40 rounded-t h-3/4"></div>
            <div className="flex-1 bg-[#14b8a6]/60 rounded-t h-2/4"></div>
            <div className="flex-1 bg-[#14b8a6]/80 rounded-t h-4/5"></div>
            <div className="flex-1 bg-[#14b8a6] rounded-t h-full"></div>
            <div className="flex-1 bg-[#f87171]/40 rounded-t h-5/6"></div>
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-lg font-bold">Linked Habits</h3>
          <div className="space-y-3">
            <div className="bg-[#f8fafc] dark:bg-[#e2e8f0]/10 border border-[#e2e8f0] dark:border-[#14b8a6]/10 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#14b8a6]/20 flex items-center justify-center text-[#14b8a6]">
                  <Activity size={24} />
                </div>
                <div>
                  <p className="font-bold">Daily Run</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    12 Day Streak • 5km Goal
                  </p>
                </div>
              </div>
              <button className="w-10 h-10 rounded-full bg-[#14b8a6] text-[#11211f] flex items-center justify-center">
                <CheckCircle2 size={24} />
              </button>
            </div>
            <div className="bg-[#f8fafc] dark:bg-[#e2e8f0]/10 border border-[#e2e8f0] dark:border-[#14b8a6]/10 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#d4a017]/20 flex items-center justify-center text-[#d4a017]">
                  <Droplet size={24} />
                </div>
                <div>
                  <p className="font-bold">Hydration</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    8 Day Streak • 3L Goal
                  </p>
                </div>
              </div>
              <button className="w-10 h-10 rounded-full border border-[#14b8a6]/30 text-[#14b8a6] flex items-center justify-center hover:bg-[#14b8a6]/10">
                <Plus size={24} />
              </button>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-lg font-bold">Milestones</h3>
          <div className="relative pl-8 space-y-8 before:content-[''] before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-0.5 before:bg-teal-500/20">
            <Milestone
              title="Base Training"
              subtitle="Completed Oct 12"
              status="completed"
            />
            <Milestone
              title="10K Practice Race"
              subtitle="Completed Nov 05"
              status="completed"
            />
            <Milestone
              title="Half Marathon Benchmark"
              subtitle="Target: Dec 15"
              desc="Currently 15km into the long run progression."
              status="current"
            />
            <Milestone
              title="Full Race Day"
              subtitle="Target: Jan 20"
              status="upcoming"
            />
          </div>
        </section>
      </main>
    </div>
  );
}

function Milestone({
  title,
  subtitle,
  desc,
  status,
}: {
  title: string;
  subtitle: string;
  desc?: string;
  status: "completed" | "current" | "upcoming";
}) {
  return (
    <div className={`relative ${status === "upcoming" ? "opacity-40" : ""}`}>
      <div
        className={`absolute -left-[23px] top-1 w-4 h-4 rounded-full ring-4 ring-[#f8fafc] dark:ring-[#11211f] ${status === "completed" ? "bg-[#d4a017]" : status === "current" ? "bg-[#14b8a6] border-2 border-[#d4a017]" : "bg-[#f87171]"}`}
      ></div>
      <div>
        <p className="font-bold text-slate-900 dark:text-slate-100">{title}</p>
        <p
          className={`text-xs ${status === "current" ? "text-amber-400" : status === "completed" ? "text-teal-500" : "text-slate-500"}`}
        >
          {subtitle}
        </p>
        {desc && <p className="mt-2 text-sm text-slate-500">{desc}</p>}
      </div>
    </div>
  );
}
