import React from 'react';
import { Flame, Check, Droplet, Dumbbell, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="animate-in fade-in duration-500">
      <header className="p-6 flex items-center justify-between sticky top-0 bg-[#f6f8f8]/80 dark:bg-[#11211f]/80 backdrop-blur-md z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center overflow-hidden border border-teal-500/30">
            <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.username || 'User')}&background=0f766e&color=fff`} alt="Profile" className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Good morning,</p>
            <h1 className="text-xl font-bold tracking-tight">{user?.username || 'User'}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-teal-500/10 dark:bg-teal-500/20 px-3 py-1.5 rounded-full border border-teal-500/20">
          <Flame size={16} className="text-teal-500" />
          <span className="text-sm font-bold text-teal-500">7-day streak</span>
        </div>
      </header>

      <main className="px-6 space-y-8">
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Active Goals</h2>
            <button className="text-teal-500 text-sm font-medium">View all</button>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 -mx-6 px-6 snap-x no-scrollbar">
            <GoalProgressCard title="Marathon Prep" progress={75} onClick={() => navigate('/goal/marathon')} />
            <GoalProgressCard title="Learn Italian" progress={40} onClick={() => navigate('/goal/italian')} />
            <GoalProgressCard title="Read 12 Books" progress={90} onClick={() => navigate('/goal/books')} />
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-4">Today's Focus</h2>
          <div className="space-y-3">
            <FocusItem title="Morning Meditation" subtitle="Habit • 10 mins" icon={<Check size={20} />} completed />
            <FocusItem title="Drink 2L Water" subtitle="Habit • Daily" icon={<Droplet size={20} />} completed />
            <FocusItem title="Gym Session" subtitle="Todo • High Priority" icon={<Dumbbell size={20} />} />
            <FocusItem title="Read 20 Pages" subtitle="Habit • Italian Goal" icon={<BookOpen size={20} />} />
          </div>
        </section>

        <section className="pb-8">
          <h2 className="text-lg font-bold mb-4">Habit Consistency</h2>
          <div className="bg-white dark:bg-slate-800/40 p-5 rounded-xl border border-slate-200 dark:border-slate-700/50">
            <div className="flex justify-between items-center mb-4">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">This Week</p>
              <p className="text-xs font-bold text-teal-500">82% Completion</p>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                <div key={day} className="flex flex-col gap-2">
                  <div className="text-[10px] text-center text-slate-400 uppercase font-bold">{day}</div>
                  <div className={`aspect-square rounded ${i === 4 ? 'bg-teal-500' : i === 6 ? 'bg-slate-100 dark:bg-slate-700' : 'bg-teal-500/' + ((i+1)*20)}`}></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function GoalProgressCard({ title, progress, onClick }: { title: string, progress: number, onClick: () => void }) {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div onClick={onClick} className="snap-start cursor-pointer min-w-[140px] bg-white dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700/50 flex flex-col items-center gap-3 hover:border-teal-500/50 transition-colors">
      <div className="relative w-16 h-16">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="16" fill="none" className="stroke-slate-100 dark:stroke-slate-700" strokeWidth="3" />
          <circle cx="18" cy="18" r="16" fill="none" className="stroke-teal-500 transition-all duration-1000 ease-out" strokeWidth="3" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">{progress}%</div>
      </div>
      <p className="text-xs font-semibold text-center truncate w-full">{title}</p>
    </div>
  );
}

function FocusItem({ title, subtitle, icon, completed = false }: { title: string, subtitle: string, icon: React.ReactNode, completed?: boolean }) {
  return (
    <label className="flex items-center gap-4 bg-white dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-700/50 cursor-pointer group hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
      <input type="checkbox" checked={completed} readOnly className="w-5 h-5 rounded border-slate-300 dark:border-slate-600 text-teal-500 focus:ring-teal-500 bg-transparent" />
      <div className="flex-1">
        <p className={`text-sm font-medium ${completed ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>{title}</p>
        <p className="text-[10px] text-slate-500 dark:text-slate-400">{subtitle}</p>
      </div>
      <div className={completed ? 'text-slate-300 dark:text-slate-600' : 'text-teal-500'}>
        {icon}
      </div>
    </label>
  );
}
