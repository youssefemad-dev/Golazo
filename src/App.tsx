import { useState, useEffect } from "react";
import {
  Routes,
  Route,
  Link,
  useLocation,
  Navigate,
  Outlet,
} from "react-router-dom";
import { Home, Target, CheckCircle, User, Plus } from "lucide-react";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Welcome from "./views/Welcome";
import Login from "./views/Login";
import Dashboard from "./views/Dashboard";
import GoalsList from "./views/GoalsList";
import HabitTracker from "./views/HabitTracker";
import GoalDetail from "./views/GoalDetail";
import AddEditGoalModal from "./modals/AddEditGoalModal";

function MainLayout() {
  const location = useLocation();
  const [isAddGoalModalOpen, setIsAddGoalModalOpen] = useState(false);

  // Hide nav on goal detail
  const hideNav = location.pathname.startsWith("/goal/");

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#11211f] text-slate-900 dark:text-slate-100 font-sans pb-24 transition-colors duration-300">
      <Outlet context={{ openAddGoal: () => setIsAddGoalModalOpen(true) }} />

      {!hideNav && (
        <nav className="fixed bottom-0 left-0 right-0 bg-[#e2e8f0]/90 dark:bg-[#11211f]/90 backdrop-blur-lg border-t border-[#e2e8f0] dark:border-[#14b8a6]/10 px-6 py-2 pb-6 flex justify-between items-center z-40">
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

          <div className="relative -top-8">
            <button
              onClick={() => setIsAddGoalModalOpen(true)}
              className="bg-[#14b8a6] text-white p-4 rounded-full shadow-xl shadow-[#14b8a6]/20 hover:scale-110 transition-transform"
            >
              <Plus size={24} />
            </button>
          </div>

          <NavItem
            to="/habits"
            icon={CheckCircle}
            label="Habits"
            isActive={location.pathname === "/habits"}
          />
          <NavItem
            to="/profile"
            icon={User}
            label="Profile"
            isActive={location.pathname === "/profile"}
          />
        </nav>
      )}

      {isAddGoalModalOpen && (
        <AddEditGoalModal onClose={() => setIsAddGoalModalOpen(false)} />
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
  icon: React.ComponentType<{ size?: number; stroke?: string }>;
  label: string;
  isActive: boolean;
}) {
  return (
    <Link
      to={to}
      className={`flex flex-col items-center gap-1 transition-colors ${isActive ? "text-[#14b8a6]" : "text-slate-400 hover:text-[#14b8a6]"}`}
    >
      <Icon size={24} stroke={isActive ? "#14b8a6" : "#94a3b8"} />
      <span className={`text-[10px] ${isActive ? "font-bold" : "font-medium"}`}>
        {label}
      </span>
    </Link>
  );
}

function ProfilePlaceholder() {
  return (
    <div className="p-6 text-center pt-20 text-slate-500 dark:text-slate-400">
      Profile coming soon
    </div>
  );
}

export default function App() {
  // Ensure dark mode is default
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <AuthProvider>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />

        {/* Protected onboarding/welcome route */}
        <Route
          path="/welcome"
          element={
            <ProtectedRoute>
              <Welcome />
            </ProtectedRoute>
          }
        />

        {/* Protected main app routes */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/goals" element={<GoalsList />} />
          <Route path="/habits" element={<HabitTracker />} />
          <Route path="/profile" element={<ProfilePlaceholder />} />
          <Route path="/goal/:id" element={<GoalDetail />} />
        </Route>

        {/* Catch-all: redirect to login or welcome depending on auth state */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}
