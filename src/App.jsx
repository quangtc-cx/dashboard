import { useEffect, useState } from "react";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import StaffLogin from "./pages/StaffLoginClean";
import StaffView from "./pages/StaffViewRestored";
import LeaderView from "./pages/LeaderViewClean";
import ManagerView from "./pages/ManagerViewClean";
import AllView from "./pages/AllViewClean";

const STAFF_SESSION_KEY = "dashboard-demo-staff-session";
const THEME_KEY = "dashboard-theme";

function loadSession() {
  try {
    const saved = window.localStorage.getItem(STAFF_SESSION_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (parsed?.role === "director") {
      return {
        ...parsed,
        role: "all",
        roleLabel: parsed.roleLabel === "Director" ? "All" : parsed.roleLabel,
        route: "/all",
      };
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveSession(session) {
  window.localStorage.setItem(STAFF_SESSION_KEY, JSON.stringify(session));
}

function clearSession() {
  window.localStorage.removeItem(STAFF_SESSION_KEY);
}

function loadTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    return saved === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function App() {
  const [staffSession, setStaffSession] = useState(() => loadSession());
  const [theme, setTheme] = useState(() => loadTheme());

  useEffect(() => {
    if (!staffSession) {
      clearSession();
      return;
    }

    saveSession(staffSession);
  }, [staffSession]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = () => setTheme((current) => (current === "dark" ? "light" : "dark"));

  return (
    <Router>
      <div className="w-full">
        <Routes>
          <Route path="/" element={<StaffLogin onLogin={setStaffSession} theme={theme} onToggleTheme={toggleTheme} />} />
          <Route
            path="/leader"
            element={
              staffSession?.role === "leader" ? (
                <LeaderView
                  theme={theme}
                  leaderSession={staffSession}
                  onLogout={() => setStaffSession(null)}
                  onToggleTheme={toggleTheme}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/manager"
            element={
              staffSession?.role === "manager" ? (
                <ManagerView
                  managerSession={staffSession}
                  onLogout={() => setStaffSession(null)}
                  theme={theme}
                  onToggleTheme={toggleTheme}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/all"
            element={
              staffSession?.role === "all" ? (
                <AllView
                  allSession={staffSession}
                  onLogout={() => setStaffSession(null)}
                  theme={theme}
                  onToggleTheme={toggleTheme}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/staff"
            element={
              staffSession ? (
                <StaffView
                  staffSession={staffSession}
                  onLogout={() => setStaffSession(null)}
                  theme={theme}
                  onToggleTheme={toggleTheme}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="*"
            element={
              <Navigate
                to={
                  staffSession
                    ? staffSession.role === "leader"
                      ? "/leader"
                      : staffSession.role === "manager"
                        ? "/manager"
                        : staffSession.role === "all"
                          ? "/all"
                        : "/staff"
                    : "/"
                }
                replace
              />
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
