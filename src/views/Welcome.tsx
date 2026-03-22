import { Flag, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useNotify } from "../hooks/useNotify";

export default function Welcome() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const notify = useNotify();

  const handleLogout = async () => {
    try {
      await logout();
      notify('Logged out successfully', 'success', 2000);
      navigate("/login");
    } catch (error) {
      notify('Failed to logout. Please try again.', 'error', 3000);
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#11211f] text-slate-900 dark:text-slate-100 flex flex-col animate-in fade-in duration-500">
      <header className="flex items-center justify-between p-6">
        <div className="w-10"></div>
        <h2 className="text-[#14b8a6] text-xl font-bold tracking-tight">
          Golazo
        </h2>
        <button
          onClick={handleLogout}
          className="text-slate-500 dark:text-slate-400 text-sm font-medium hover:text-[#14b8a6] transition-colors flex items-center gap-1"
        >
          <LogOut size={14} />
          Sign out
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
        <div className="w-full max-w-sm mx-auto space-y-12">
          <div className="relative w-full aspect-square rounded-3xl overflow-hidden bg-[#14b8a6]/10 flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-[#14b8a6]/20 to-transparent"></div>
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-48 h-48 rounded-full bg-[#14b8a6]/20 flex items-center justify-center border border-[#14b8a6]/30">
                <Flag size={80} className="text-[#14b8a6] fill-[#14b8a6]" />
              </div>
            </div>
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 2px 2px, #14b8a5 1px, transparent 0)",
                backgroundSize: "24px 24px",
              }}
            ></div>
          </div>

          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Set big goals
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
              Dream big and define what success looks like for you. Your journey
              starts with a single vision.
            </p>
          </div>

          <div className="flex justify-center items-center gap-3">
            <div className="h-1.5 w-8 rounded-full bg-[#14b8a6]"></div>
            <div className="h-1.5 w-1.5 rounded-full bg-[#14b8a6]/30"></div>
            <div className="h-1.5 w-1.5 rounded-full bg-[#14b8a6]/30"></div>
          </div>
        </div>
      </main>

      <footer className="p-6 pb-12 w-full max-w-sm mx-auto space-y-4">
        <button
          onClick={() => navigate("/")}
          className="w-full bg-[#14b8a6] hover:bg-[#14b8a6]/90 text-white font-semibold py-4 rounded-xl transition-colors text-lg shadow-lg shadow-[#14b8a6]/20"
        >
          Continue
        </button>
        <div className="text-center">
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium py-2">
            Welcome,{" "}
            <span className="text-[#14b8a6] font-semibold">
              {user?.username || "User"}
            </span>
            !
          </p>
        </div>
      </footer>
    </div>
  );
}
