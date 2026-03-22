import React, { lazy, Suspense, useEffect, useState } from "react";
import {
  Routes,
  Route,
  Link,
  useLocation,
  Navigate,
  Outlet,
} from "react-router-dom";
import {
  Home,
  Target,
  CheckCircle,
  Plus,
  BookOpen,
  BarChart2,
  ListTodo,
} from "lucide-react";
import { AuthProvider } from "./contexts/AuthContext";
import { AppProvider, useApp } from "./contexts/AppContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { NotificationToast } from "./components/NotificationToast";

// ── Eagerly-loaded views (critical path) ─────────────────────────────────────
import Welcome from "./views/Welcome";
import Login from "./views/Login";
import Dashboard from "./views/Dashboard";

// ── Lazy-loaded views (code-split for performance) ────────────────────────────
const GoalsList = lazy(() => import("./views/GoalsList"));
const GoalDetail = lazy(() => import("./views/GoalDetail"));
const HabitTracker = lazy(() => import("./views/HabitTracker"));
const AnalyticsPage = lazy(() => import("./views/Analytics"));
const CalendarPage = lazy(() => import("./views/CalendarView"));
const SettingsPage = lazy(() => import("./views/Settings"));
const TodoListPage = lazy(() => import("./views/TodoList"));
const IdentityJournalPage = lazy(() => import("./views/IdentityJournal"));

// ── Modals ────────────────────────────────────────────────────────────────────
import AddEditGoalModal from "./modals/AddEditGoalModal";

// ─── Spinner ─────────────────────────────────────────────────────────────────

function PageSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-10 h-10 rounded-full border-4 border-teal-500/20 border-t-teal-500 animate-spin" />
    </div>
  );
}

// ─── App-level context: FAB open-goal state shared to sub-routes ─────────────

type OutletCtx = { openAddGoal: () => void };

function MainLayout() {
  const location = useLocation();
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const { isLoading } = useApp();

  const hideNav = location.pathname.startsWith("/goal/");

  if (isLoading) {
    return <PageSpinner />;
  }

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] dark:bg-[#11211f] text-slate-900 dark:text-slate-100 font-sans pb-safe transition-colors duration-300">
      <Suspense fallback={<PageSpinner />}>
        <Outlet
          context={
            { openAddGoal: () => setIsAddGoalOpen(true) } satisfies OutletCtx
          }
        />
      </Suspense>

      {!hideNav && (
        <nav className="fixed bottom-0 left-0 right-0 bg-[#e2e8f0]/90 dark:bg-[#11211f]/90 backdrop-blur-lg border-t border-[#e2e8f0] dark:border-[#14b8a6]/10 px-1 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] flex justify-around items-center z-40">
          <NavItem
            to="/"
            icon={Home}
            label="Home"
            isActive={location.pathname === "/"}
          />
          <NavItem
            to="/goals"
            icon={Target}
            label="Goals"
            isActive={location.pathname === "/goals"}
          />


          <NavItem
            to="/habits"
            icon={CheckCircle}
            label="Habits"
            isActive={location.pathname === "/habits"}
          />

          {/* FAB */}
          <div className="relative -top-7">
            <button
              id="fab-add-goal"
              onClick={() => setIsAddGoalOpen(true)}
              className="bg-[#14b8a6] text-white p-4 rounded-full shadow-xl shadow-[#14b8a6]/30 hover:scale-110 active:scale-95 transition-transform"
            >
              <Plus size={24} />
            </button>
          </div>


          <NavItem
            to="/todos"
            icon={ListTodo}
            label="Todos"
            isActive={location.pathname === "/todos"}
          />
          <NavItem
            to="/analytics"
            icon={BarChart2}
            label="Stats"
            isActive={location.pathname === "/analytics"}
          />
          <NavItem
            to="/journal"
            icon={BookOpen}
            label="Journal"
            isActive={location.pathname === "/journal"}
          />
        </nav>
      )}

      {isAddGoalOpen && (
        <AddEditGoalModal onClose={() => setIsAddGoalOpen(false)} />
      )}
    </div>
  );
}

function NavItem({
  to,
  icon: Icon,
  label,
  isActive,
}: {
  to: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  isActive: boolean;
}) {
  return (
    <Link
      to={to}
      className={`flex flex-col items-center gap-0.5 px-2 min-w-0 transition-colors ${
        isActive ? "text-[#14b8a6]" : "text-slate-400 hover:text-[#14b8a6]"
      }`}
    >
      <Icon
        size={20}
        className={isActive ? "text-[#14b8a6]" : "text-slate-400"}
      />
      <span
        className={`text-[8px] font-bold uppercase tracking-wider truncate ${
          isActive ? "text-[#14b8a6]" : ""
        }`}
      >
        {label}
      </span>
    </Link>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <NotificationProvider>
      <AuthProvider>
        <AppProvider>
          <NotificationToast />
          <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />

          {/* Onboarding */}
          <Route
            path="/welcome"
            element={
              <ProtectedRoute>
                <Welcome />
              </ProtectedRoute>
            }
          />

          {/* Main app (protected + layout) */}
          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route
              path="/goals"
              element={
                <Suspense fallback={<PageSpinner />}>
                  <GoalsList />
                </Suspense>
              }
            />
            <Route
              path="/goal/:id"
              element={
                <Suspense fallback={<PageSpinner />}>
                  <GoalDetail />
                </Suspense>
              }
            />
            <Route
              path="/habits"
              element={
                <Suspense fallback={<PageSpinner />}>
                  <HabitTracker />
                </Suspense>
              }
            />
            <Route
              path="/analytics"
              element={
                <Suspense fallback={<PageSpinner />}>
                  <AnalyticsPage />
                </Suspense>
              }
            />
            <Route
              path="/calendar"
              element={
                <Suspense fallback={<PageSpinner />}>
                  <CalendarPage />
                </Suspense>
              }
            />
            <Route
              path="/settings"
              element={
                <Suspense fallback={<PageSpinner />}>
                  <SettingsPage />
                </Suspense>
              }
            />
            <Route
              path="/todos"
              element={
                <Suspense fallback={<PageSpinner />}>
                  <TodoListPage />
                </Suspense>
              }
            />
            <Route
              path="/journal"
              element={
                <Suspense fallback={<PageSpinner />}>
                  <IdentityJournalPage />
                </Suspense>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AppProvider>
    </AuthProvider>
    </NotificationProvider>
  );
}
