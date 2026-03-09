import { X, Sparkles, Plus, Trash2 } from 'lucide-react';

export default function AddEditGoalModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#1a2e2c] rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-teal-500/20 animate-in zoom-in-95 duration-200">
        <div className="flex h-6 w-full items-center justify-center">
          <div className="h-1.5 w-12 rounded-full bg-slate-300 dark:bg-teal-500/30"></div>
        </div>
        
        <div className="px-6 py-4 flex justify-between items-center border-b border-slate-100 dark:border-teal-500/10">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Edit Goal</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-teal-500/10 transition-colors">
            <X size={24} />
          </button>
        </div>

        <form className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          <div className="space-y-2">
            <label className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-teal-500/70">Goal Title</label>
            <input 
              type="text" 
              defaultValue="Run a Half Marathon"
              className="w-full h-14 px-4 rounded-lg bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 focus:ring-2 focus:ring-teal-500 focus:border-transparent text-lg placeholder-slate-400 dark:placeholder-slate-600 transition-all outline-none" 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-teal-500/70">Category</label>
              <select className="w-full h-14 px-4 rounded-lg bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all outline-none appearance-none">
                <option>Fitness</option>
                <option>Career</option>
                <option>Finance</option>
                <option>Personal Growth</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-teal-500/70">Target Date</label>
              <input 
                type="date" 
                defaultValue="2024-12-31"
                className="w-full h-14 px-4 rounded-lg bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all outline-none" 
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-teal-500/70">Timeframe</label>
            <input 
              type="text" 
              defaultValue="6 months"
              className="w-full h-14 px-4 rounded-lg bg-slate-50 dark:bg-[#11211f] border border-slate-200 dark:border-teal-500/30 focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all outline-none" 
            />
          </div>

          <button type="button" className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg border-2 border-dashed border-teal-500/40 text-teal-500 hover:bg-teal-500/5 transition-colors font-medium">
            <Sparkles size={20} />
            AI Suggest Habits & Milestones
          </button>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-teal-500/70">Stages & Milestones</label>
              <button type="button" className="text-teal-500 text-sm font-bold flex items-center gap-1 hover:underline">
                <Plus size={18} /> Add Stage
              </button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-teal-500/10 border border-slate-100 dark:border-teal-500/20">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/20 text-teal-500 flex items-center justify-center font-bold text-xs">1</div>
                <div className="flex-1">
                  <input type="text" defaultValue="Run 5km without stopping" className="bg-transparent border-none p-0 focus:ring-0 w-full font-medium outline-none" />
                </div>
                <button type="button" className="text-slate-400 hover:text-red-500">
                  <Trash2 size={20} />
                </button>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-teal-500/10 border border-slate-100 dark:border-teal-500/20 opacity-70">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/20 text-teal-500 flex items-center justify-center font-bold text-xs">2</div>
                <div className="flex-1">
                  <input type="text" defaultValue="Reach 10km weekly volume" className="bg-transparent border-none p-0 focus:ring-0 w-full font-medium outline-none" />
                </div>
                <button type="button" className="text-slate-400 hover:text-red-500">
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 dark:border-teal-500/10 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 h-14 rounded-lg bg-slate-100 dark:bg-teal-500/20 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-200 dark:hover:bg-teal-500/30 transition-colors">
              Discard
            </button>
            <button type="button" onClick={onClose} className="flex-[2] h-14 rounded-lg bg-teal-500 text-white font-bold text-lg shadow-lg shadow-teal-500/25 hover:brightness-110 active:scale-[0.98] transition-all">
              Save Goal
            </button>
          </div>
        </form>

        <div className="absolute -top-12 -right-12 w-32 h-32 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
      </div>
    </div>
  );
}
