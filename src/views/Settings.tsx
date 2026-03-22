import { useNavigate } from 'react-router-dom';
import { Settings, LogOut, CalendarDays, ChevronRight, Shield, Bell, BellOff, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useApp } from '../contexts/AppContext';
import { useNotify } from '../hooks/useNotify';
import { usePushNotifications } from '../hooks/usePushNotifications';
import { todayKey, isCompletedOn } from '../utils/habitUtils';
import { useMemo } from 'react';

export default function SettingsPage() {
  const navigate  = useNavigate();
  const { user, logout } = useAuth();
  const { goals, habits } = useApp();
  const notify = useNotify();
  const { isSupported, permission, requestPermission, sendHabitReminder, sendStreakAlert, sendDailySummary } = usePushNotifications();

  const today = todayKey();
  const activeHabits = useMemo(() => habits.filter(h => !h.archived), [habits]);
  const completedToday = useMemo(
    () => activeHabits.filter(h => isCompletedOn(h, today)).length,
    [activeHabits, today],
  );

  const handleLogout = async () => {
    try {
      await logout();
      notify('Logged out successfully', 'success', 2000);
      navigate('/login');
    } catch (error) {
      notify('Failed to logout. Please try again.', 'error', 3000);
      console.error('Logout failed:', error);
    }
  };

  const handleEnableNotifications = async () => {
    if (!isSupported) {
      notify('Notifications not supported in this browser', 'error', 3000);
      return;
    }
    const result = await requestPermission();
    if (result === 'granted') {
      notify('Notifications enabled! ✅', 'success', 2000);
      // send a welcome notification immediately so user sees it works
      sendDailySummary(completedToday, activeHabits.length);
    } else if (result === 'denied') {
      notify('Notifications blocked. Please allow them in browser settings.', 'error', 4000);
    }
  };

  const handleTestNotify = () => {
    if (permission !== 'granted') {
      notify('Enable notifications first', 'warning', 2500);
      return;
    }
    // Send a streak alert for the first habit with a streak, or a generic one
    const streaked = activeHabits.find(h => h.streak > 0);
    if (streaked) {
      sendStreakAlert(streaked.title, streaked.streak);
    } else if (activeHabits.length > 0) {
      sendHabitReminder(activeHabits[0].title);
    } else {
      sendDailySummary(0, 0);
    }
    notify('Test notification sent!', 'info', 2000);
  };

  const notifLabel =
    !isSupported ? 'Not supported'
    : permission === 'granted' ? 'Enabled'
    : permission === 'denied' ? 'Blocked (check browser)'
    : 'Tap to enable';

  const notifColor =
    permission === 'granted' ? 'text-teal-500'
    : permission === 'denied' ? 'text-rose-500'
    : 'text-amber-500';

  const rows = [
    {
      icon: <CalendarDays size={18} className="text-teal-500" />,
      label: 'Calendar View',
      sub: 'See goal deadlines & schedule',
      action: () => navigate('/calendar'),
    },
  ];

  return (
    <div className="animate-in fade-in duration-500">
      <header className="sticky top-0 z-10 bg-[#e2e8f0]/80 dark:bg-[#11211f]/80 backdrop-blur-md border-b border-[#e2e8f0] dark:border-[#14b8a6]/10 px-4 py-4 flex items-center gap-2">
        <Settings className="text-[#14b8a6]" size={24} />
        <h1 className="text-xl font-bold tracking-tight text-[#14b8a6]">Settings</h1>
      </header>

      <main className="px-4 pt-6 pb-28 space-y-6 max-w-lg mx-auto">

        {/* ── Profile card ── */}
        <div className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-teal-500/30 flex-shrink-0">
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.username || 'U')}&background=0f766e&color=fff&bold=true&size=128`}
              alt="avatar"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-lg truncate">{user?.username || 'User'}</p>
            <p className="text-sm text-slate-500 truncate">{user?.email || 'Puter Account'}</p>
          </div>
        </div>

        {/* ── Stats summary ── */}
        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            { label: 'Goals',     value: goals.length },
            { label: 'Habits',    value: habits.length },
            { label: 'Done',      value: goals.filter(g => g.status === 'completed').length },
          ].map((s) => (
            <div key={s.label} className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-xl py-3">
              <p className="text-xl font-black text-teal-500">{s.value}</p>
              <p className="text-[10px] text-slate-500 uppercase font-bold">{s.label}</p>
            </div>
          ))}
        </div>

        {/* ── Notifications card ── */}
        <div className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/50 flex items-center gap-2">
            <Bell size={16} className="text-teal-500" />
            <h3 className="font-bold text-sm">Push Notifications</h3>
          </div>

          {/* Status row */}
          <div className="px-4 py-4 flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">Habit Reminders</p>
              <p className={`text-xs font-semibold mt-0.5 ${notifColor}`}>{notifLabel}</p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Get daily reminders and streak alerts for your habits
              </p>
            </div>
            <div className="flex-shrink-0">
              {permission === 'granted' ? (
                <div className="w-10 h-10 bg-teal-500/10 rounded-full flex items-center justify-center">
                  <CheckCircle2 size={20} className="text-teal-500" />
                </div>
              ) : (
                <div className="w-10 h-10 bg-slate-200/70 dark:bg-slate-700/50 rounded-full flex items-center justify-center">
                  <BellOff size={20} className="text-slate-400" />
                </div>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="px-4 pb-4 flex gap-2">
            {permission !== 'granted' && isSupported && (
              <button
                onClick={handleEnableNotifications}
                className="flex-1 h-10 bg-teal-500 text-white rounded-xl text-sm font-bold hover:brightness-110 active:scale-95 transition-all"
              >
                Enable Notifications
              </button>
            )}
            {permission === 'granted' && (
              <button
                onClick={handleTestNotify}
                className="flex-1 h-10 bg-teal-500/10 text-teal-600 dark:text-teal-400 rounded-xl text-sm font-bold hover:bg-teal-500/20 active:scale-95 transition-all border border-teal-500/20"
              >
                Send Test Notification
              </button>
            )}
            {!isSupported && (
              <p className="text-xs text-slate-400 py-2">
                Your browser does not support push notifications. Try Chrome or Safari on iOS 16.4+.
              </p>
            )}
          </div>
        </div>

        {/* ── Navigation rows ── */}
        <div className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-700/50">
          {rows.map((r, i) => (
            <button key={i} onClick={r.action} className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors text-left">
              <div className="w-9 h-9 rounded-xl bg-teal-500/10 flex items-center justify-center flex-shrink-0">{r.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">{r.label}</p>
                <p className="text-xs text-slate-500">{r.sub}</p>
              </div>
              <ChevronRight size={16} className="text-slate-400 flex-shrink-0" />
            </button>
          ))}
        </div>

        {/* ── About ── */}
        <div className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-teal-500" />
            <h3 className="font-bold text-sm">About Golazo</h3>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Golazo is your personal productivity platform. All data is stored securely in your Puter cloud account. No data is shared or sold.
          </p>
          <p className="text-[10px] text-slate-400">Version 2.0.0 · Built with React + Puter.js</p>
        </div>

        {/* ── Sign out ── */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-rose-500/10 text-rose-500 font-bold hover:bg-rose-500/20 active:scale-95 transition-all"
        >
          <LogOut size={18} /> Sign Out
        </button>
      </main>
    </div>
  );
}
