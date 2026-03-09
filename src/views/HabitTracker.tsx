import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Bike,
  Droplet,
  User as Meditation,
  Flame,
} from "lucide-react";

export default function HabitTracker() {
  return (
    <div className="animate-in fade-in duration-500 flex flex-col h-full bg-[#f8fafc]">
      <header className="flex items-center justify-between p-4 sticky top-0 bg-[#e2e8f0]/80 dark:bg-[#11211f]/80 backdrop-blur-md z-10 border-b border-[#e2e8f0] dark:border-[#14b8a6]/10">
        <div className="flex items-center gap-3">
          <div className="bg-[#14b8a6]/20 p-2 rounded-lg">
            <CheckCircle2 className="text-[#14b8a6]" size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#14b8a6]">
            Habits
          </h1>
        </div>
        <button className="p-2 hover:bg-teal-500/10 rounded-full transition-colors">
          <CalendarIcon size={20} />
        </button>
      </header>

      <section className="p-4">
        <div className="bg-teal-500/5 rounded-xl p-4 border border-teal-500/10">
          <div className="flex items-center justify-between mb-4">
            <button className="p-1 hover:bg-teal-500/10 rounded-full">
              <ChevronLeft size={20} />
            </button>
            <h2 className="font-semibold">October 2023</h2>
            <button className="p-1 hover:bg-teal-500/10 rounded-full">
              <ChevronRight size={20} />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
              <span
                key={i}
                className="text-xs font-medium text-slate-500 uppercase"
              >
                {d}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            <div className="h-8 flex items-center justify-center text-slate-400 text-sm">
              28
            </div>
            <div className="h-8 flex items-center justify-center text-slate-400 text-sm">
              29
            </div>
            <div className="h-8 flex items-center justify-center text-slate-400 text-sm">
              30
            </div>
            <button className="h-8 flex items-center justify-center text-sm rounded-full hover:bg-teal-500/10">
              1
            </button>
            <button className="h-8 flex items-center justify-center text-sm rounded-full hover:bg-teal-500/10">
              2
            </button>
            <button className="h-8 flex items-center justify-center text-sm rounded-full hover:bg-teal-500/10">
              3
            </button>
            <button className="h-8 flex items-center justify-center text-sm rounded-full bg-teal-500 text-white font-bold">
              4
            </button>
            <button className="h-8 flex items-center justify-center text-sm rounded-full hover:bg-teal-500/10">
              5
            </button>
            <button className="h-8 flex items-center justify-center text-sm rounded-full hover:bg-teal-500/10">
              6
            </button>
            <button className="h-8 flex items-center justify-center text-sm rounded-full hover:bg-teal-500/10">
              7
            </button>
          </div>
        </div>
      </section>

      <div className="px-4 mb-4">
        <div className="flex border-b border-teal-500/10">
          <button className="px-6 py-2 border-b-2 border-teal-500 text-teal-500 font-semibold text-sm">
            Daily
          </button>
          <button className="px-6 py-2 border-b-2 border-transparent text-slate-500 font-medium text-sm">
            Weekly
          </button>
        </div>
      </div>

      <main className="flex-1 overflow-y-auto px-4 pb-24 space-y-6">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Fitness
            </h3>
            <span className="text-xs text-teal-500 bg-teal-500/10 px-2 py-0.5 rounded-full font-medium">
              2/3 Done
            </span>
          </div>
          <div className="space-y-3">
            <HabitCard
              title="Morning Run"
              icon={
                <CheckCircle2 size={24} className="fill-white text-teal-500" />
              }
              iconBg="bg-teal-500"
              freq="4×/week"
              streak={12}
              completed={true}
              progressText="+0.8% toward marathon"
            />
            <HabitCard
              title="Evening Cycling"
              icon={<Bike size={24} />}
              iconBg="bg-slate-100 dark:bg-slate-700 text-slate-400"
              freq="2×/week"
              streak={0}
              completed={false}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Health
            </h3>
            <span className="text-xs text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full font-medium">
              0/2 Done
            </span>
          </div>
          <div className="space-y-3">
            <HabitCard
              title="Drink 3L Water"
              icon={<Droplet size={24} />}
              iconBg="bg-slate-100 dark:bg-slate-700 text-slate-400"
              freq="Daily"
              streak={45}
              completed={false}
            />
            <HabitCard
              title="Meditation"
              icon={<Meditation size={24} />}
              iconBg="bg-slate-100 dark:bg-slate-700 text-slate-400"
              freq="5x/week"
              streak={3}
              completed={false}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function HabitCard({
  title,
  icon,
  iconBg,
  freq,
  streak,
  completed,
  progressText,
}: {
  title: string;
  icon: React.ReactNode;
  iconBg: string;
  freq: string;
  streak: number;
  completed: boolean;
  progressText?: string;
}) {
  return (
    <div
      className={`${completed ? "bg-teal-500/10 border-teal-500/20" : "bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/50"} border p-4 rounded-xl flex items-center justify-between relative overflow-hidden transition-colors`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`${iconBg} rounded-lg p-2 flex items-center justify-center`}
        >
          {icon}
        </div>
        <div>
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h4>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded font-bold uppercase">
              {freq}
            </span>
            <div
              className={`flex items-center text-xs font-bold ${streak > 0 ? "text-orange-500" : "text-slate-400"}`}
            >
              <Flame
                size={14}
                className={streak > 0 ? "fill-orange-500" : ""}
              />
              <span>{streak}</span>
            </div>
          </div>
        </div>
      </div>
      {completed ? (
        <div className="text-teal-500 flex items-center gap-1 animate-pulse">
          {progressText && (
            <span className="text-[10px] font-bold">{progressText}</span>
          )}
        </div>
      ) : (
        <button className="w-8 h-8 rounded-full border-2 border-teal-500/30 flex items-center justify-center hover:bg-teal-500/10 transition-colors">
          <CheckCircle2 size={20} className="text-transparent" />
        </button>
      )}
    </div>
  );
}
