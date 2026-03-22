import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { categoryStyles } from '../utils/goalUtils';

function sameMonth(d1: Date, d2: Date) {
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth();
}

function sameDay(d1: Date, d2: Date) {
  return sameMonth(d1, d2) && d1.getDate() === d2.getDate();
}

export default function CalendarView() {
  const { goals } = useApp();
  const today = new Date();
  const [current, setCurrent] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const firstDay = current.getDay(); // 0=Sun
  const daysInMonth = new Date(current.getFullYear(), current.getMonth() + 1, 0).getDate();

  // Pre-compute events per day
  const eventsByDay = useMemo(() => {
    const map = new Map<string, { type: 'goal' | 'habit_streak'; label: string; color: string }[]>();

    const addEvent = (dateStr: string, ev: { type: 'goal' | 'habit_streak'; label: string; color: string }) => {
      const arr = map.get(dateStr) ?? [];
      arr.push(ev);
      map.set(dateStr, arr);
    };

    // Goal deadlines
    for (const g of goals) {
      if (g.status !== 'active' && g.status !== 'completed') continue;
      const d = new Date(g.targetDate);
      if (sameMonth(d, current)) {
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        addEvent(key, { type: 'goal', label: g.title, color: categoryStyles[g.category].hex });
      }
    }

    return map;
  }, [goals, current]);

  const prevMonth = () => setCurrent(new Date(current.getFullYear(), current.getMonth() - 1, 1));
  const nextMonth = () => setCurrent(new Date(current.getFullYear(), current.getMonth() + 1, 1));

  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const selectedKey = selectedDay
    ? `${selectedDay.getFullYear()}-${selectedDay.getMonth()}-${selectedDay.getDate()}`
    : null;
  const selectedEvents = selectedKey ? (eventsByDay.get(selectedKey) ?? []) : [];

  // Upcoming goals sorted by deadline
  const upcoming = useMemo(() =>
    goals
      .filter((g) => g.status === 'active' && new Date(g.targetDate) >= today)
      .sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime())
      .slice(0, 5),
    [goals],
  );

  return (
    <div className="animate-in fade-in duration-500">
      <header className="sticky top-0 z-10 bg-[#e2e8f0]/80 dark:bg-[#11211f]/80 backdrop-blur-md border-b border-[#e2e8f0] dark:border-[#14b8a6]/10 px-4 py-4 flex items-center gap-2">
        <CalendarDays className="text-[#14b8a6]" size={24} />
        <h1 className="text-xl font-bold tracking-tight text-[#14b8a6]">Calendar</h1>
      </header>

      <main className="px-4 pt-4 pb-28 space-y-6 max-w-lg mx-auto">

        {/* ── Month navigator ── */}
        <div className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700/50">
            <button onClick={prevMonth} className="p-1.5 hover:bg-teal-500/10 rounded-lg transition-colors">
              <ChevronLeft size={20} />
            </button>
            <h2 className="font-bold">
              {current.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </h2>
            <button onClick={nextMonth} className="p-1.5 hover:bg-teal-500/10 rounded-lg transition-colors">
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 text-center py-2 border-b border-slate-100 dark:border-slate-700/30">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <span key={i} className="text-[10px] font-bold text-slate-400 uppercase">{d}</span>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-y-1 p-2">
            {/* Offset empty cells */}
            {Array(firstDay).fill(null).map((_, i) => <div key={`e-${i}`} />)}

            {Array(daysInMonth).fill(null).map((_, i) => {
              const day = i + 1;
              const date = new Date(current.getFullYear(), current.getMonth(), day);
              const dayKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
              const events = eventsByDay.get(dayKey) ?? [];
              const isToday = sameDay(date, today);
              const isSelected = selectedDay ? sameDay(date, selectedDay) : false;

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(isSelected ? null : date)}
                  className={`relative flex flex-col items-center py-1.5 rounded-xl transition-all ${
                    isToday ? 'bg-teal-500 text-white font-bold shadow-sm shadow-teal-500/40' :
                    isSelected ? 'bg-teal-500/20 text-teal-500 font-semibold' :
                    'hover:bg-slate-100 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <span className="text-sm">{day}</span>
                  {events.length > 0 && (
                    <div className="flex gap-0.5 mt-0.5">
                      {events.slice(0, 3).map((ev, ei) => (
                        <div
                          key={ei}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: isToday ? 'white' : ev.color }}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Selected day events ── */}
        {selectedDay && (
          <section className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-sm">
              {selectedDay.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
            </h3>
            {selectedEvents.length === 0 ? (
              <p className="text-sm text-slate-500 italic">No events on this day.</p>
            ) : (
              selectedEvents.map((ev, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: ev.color }} />
                  <div>
                    <p className="text-sm font-semibold">{ev.label}</p>
                    <p className="text-[10px] text-slate-500 capitalize">{ev.type === 'goal' ? 'Goal Deadline' : 'Streak Milestone'}</p>
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {/* ── Upcoming goals ── */}
        <section>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">Upcoming Deadlines</h2>
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-500 italic">No upcoming goal deadlines.</p>
          ) : (
            <div className="space-y-3">
              {upcoming.map((g) => {
                const daysLeft = Math.ceil((new Date(g.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                const style = categoryStyles[g.category];
                return (
                  <div key={g.id} className="flex items-center gap-3 bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-xl p-3">
                    <div className="w-2 h-10 rounded-full flex-shrink-0" style={{ backgroundColor: style.hex }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{g.title}</p>
                      <p className="text-xs text-slate-500">{new Date(g.targetDate).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
                      daysLeft <= 7 ? 'bg-rose-500/10 text-rose-500' :
                      daysLeft <= 30 ? 'bg-amber-500/10 text-amber-500' :
                      'bg-teal-500/10 text-teal-500'
                    }`}>
                      {daysLeft}d left
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
