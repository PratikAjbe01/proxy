import { BrowserRouter } from "react-router-dom";
import { Toaster }       from "react-hot-toast";
import { useEffect, useState } from "react";
import AppRoutes         from "./routes/AppRoutes";
import SetupPage         from "./pages/SetupPage";
import useAuthStore      from "./store/authStore";
import { checkAuthStatus, checkSetup } from "./services/authService";

const toastStyle = {
  style: {
    background:    "rgba(15, 23, 42, 0.95)",
    color:         "#f1f5f9",
    border:        "1px solid rgba(255,255,255,0.1)",
    backdropFilter: "blur(12px)",
  },
  success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
  error:   { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
};

const Spinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-900">
    <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

// Separated so all router hooks (useNavigate in SetupPage) work correctly
function AppContent() {
  const { token, login, logout, setCheckingAuth, isCheckingAuth } = useAuthStore();
  const [setupRequired, setSetupRequired] = useState(null); // null = still checking

  // ── 1. Check if first-time admin setup is needed ──
  useEffect(() => {
    checkSetup()
      .then((data) => setSetupRequired(data.setupRequired))
      .catch(() => setSetupRequired(false));
  }, []);

  // ── 2. Rehydrate auth from persisted token ────────
  useEffect(() => {
    const rehydrate = async () => {
      if (!token) {
        // No stored token — skip the API call, mark done immediately
        setCheckingAuth(false);
        return;
      }
      try {
        // FIX: now correctly calls /auth/me instead of /auth/check
        const data = await checkAuthStatus(token);
        if (data.success) {
          login(data.user, token); // refreshes user object from DB
        } else {
          logout();
        }
      } catch {
        logout(); // token expired or invalid
      }
    };
    rehydrate();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Show spinner until BOTH checks have settled
  if (setupRequired === null || isCheckingAuth) return <Spinner />;

  if (setupRequired) {
    return (
      <SetupPage onSetupComplete={() => setSetupRequired(false)} />
    );
  }

  return <AppRoutes />;
}

function App() {
  return (
    // BrowserRouter wraps everything — SetupPage can now call useNavigate()
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={toastStyle} />
      <AppContent />
    </BrowserRouter>
  );
}

export default App;