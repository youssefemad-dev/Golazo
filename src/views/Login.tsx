import { LogIn, ArrowRight } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function Login() {
  const { login, isLoading, isSignedIn } = useAuth();
  const navigate = useNavigate();

  // Redirect if already signed in — go straight to dashboard on return visits
  useEffect(() => {
    if (isSignedIn) {
      navigate("/");
    }
  }, [isSignedIn, navigate]);

  const handleLogin = async () => {
    try {
      await login();
      navigate("/welcome");
    } catch (error) {
      console.error("Login failed:", error);
      alert("Login failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#11211f] text-slate-900 dark:text-slate-100 flex flex-col animate-in fade-in duration-500">
      <header className="flex items-center justify-center p-6">
        <h2 className="text-[#14b8a6] text-2xl font-bold tracking-tight">
          Golazo
        </h2>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
        <div className="w-full max-w-sm mx-auto space-y-8">
          {/* Welcome Section */}
          <div className="text-center space-y-6">
            <div className="relative w-24 h-24 mx-auto bg-[#14b8a6]/10 rounded-full flex items-center justify-center border-2 border-[#14b8a6]/30">
              <LogIn size={48} className="text-[#14b8a6]" />
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight">
                Welcome to Golazo
              </h1>
              <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
                Sign in to start achieving your goals and building habits that
                matter.
              </p>
            </div>
          </div>

          {/* Features List */}
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#14b8a6]/20 flex items-center justify-center mt-0.5">
                <div className="w-2 h-2 rounded-full bg-[#14b8a6]"></div>
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Set Big Goals
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Define what success means to you
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#14b8a6]/20 flex items-center justify-center mt-0.5">
                <div className="w-2 h-2 rounded-full bg-[#14b8a6]"></div>
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Build Habits
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Track daily progress toward your goals
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#14b8a6]/20 flex items-center justify-center mt-0.5">
                <div className="w-2 h-2 rounded-full bg-[#14b8a6]"></div>
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Celebrate Wins
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Unlock milestones and achievements
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="p-6 pb-12 w-full max-w-sm mx-auto space-y-4">
        <button
          onClick={handleLogin}
          disabled={isLoading}
          className="w-full bg-[#14b8a6] hover:bg-[#14b8a6]/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl transition-colors text-lg shadow-lg shadow-[#14b8a6]/20 flex items-center justify-center gap-2"
        >
          <LogIn size={20} />
          {isLoading ? "Signing in..." : "Sign In"}
          {!isLoading && <ArrowRight size={18} />}
        </button>

        <p className="text-center text-slate-600 dark:text-slate-400 text-sm">
          Your goals await. Let's get started!
        </p>
      </footer>
    </div>
  );
}
