import React, { useState, useEffect } from "react";
import { apiRequest, getToken } from "./api/client";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import UltaAssistant from "./components/UltaAssistant";
import LandingPage from "./pages/LandingPage";
import HomePage from "./pages/HomePage";
import DashboardPage from "./pages/DashboardPage";
import AuthPage from "./pages/AuthPage";
import MLEnginePage from "./pages/MLEnginePage";

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("sonar_theme") || "dark");
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("landing");
  const [authRegisterMode, setAuthRegisterMode] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState("");
  const [ultaOpen, setUltaOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("sonar_theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3800);
  };

  const goToPage = (page, register = false) => {
    if (page === "auth") setAuthRegisterMode(register);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const loadNotifications = async () => {
    if (!getToken()) return;
    try {
      const data = await apiRequest("/dashboard/notifications");
      setNotifications(data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (getToken()) {
      apiRequest("/auth/me")
        .then((u) => {
          setUser(u);
          loadNotifications();
        })
        .catch(() => localStorage.removeItem("sonar_token"));
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const id = setInterval(loadNotifications, 20000);
    return () => clearInterval(id);
  }, [user]);

  const handleMarkAllRead = async () => {
    await apiRequest("/dashboard/notifications/read-all", { method: "POST" });
    loadNotifications();
  };

  const handleLogout = () => {
    localStorage.removeItem("sonar_token");
    setUser(null);
    setNotifications([]);
    goToPage("landing");
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden sonar-emerald-bg text-zinc-900 dark:text-zinc-100 transition-colors duration-300">
      <Navbar
        user={user}
        activePage={activePage}
        setActivePage={(p) => goToPage(p, false)}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
        onLogout={handleLogout}
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenUlta={() => setUltaOpen(true)}
      />

      {toast && (
        <div className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-20 z-40 sm:max-w-sm bg-zinc-900 text-white dark:bg-emerald-950 dark:text-emerald-100 border border-emerald-700/50 px-4 py-3 rounded-xl shadow-lg text-xs font-mono">
          {toast}
        </div>
      )}

      <div className="flex-1 w-full">
        {activePage === "landing" && (
          <LandingPage
            user={user}
            onExplore={() => goToPage("offers")}
            onSignUp={() => (user ? goToPage("dashboard") : goToPage("auth", true))}
            onOpenMlEngine={() => goToPage("ml-engine")}
            onOpenUlta={() => setUltaOpen(true)}
          />
        )}

        {activePage === "offers" && (
          <HomePage
            user={user}
            onRequireAuth={() => goToPage("auth", false)}
            onToast={showToast}
            refreshNotifications={loadNotifications}
          />
        )}

        {activePage === "ml-engine" && (
          <MLEnginePage
            onGoToExplore={() => goToPage("offers")}
            onToast={showToast}
            refreshNotifications={loadNotifications}
          />
        )}

        {activePage === "dashboard" && user && (
          <DashboardPage
            user={user}
            notifications={notifications}
            onMarkAllRead={handleMarkAllRead}
            onToast={showToast}
          />
        )}

        {activePage === "auth" && (
          <AuthPage
            defaultRegister={authRegisterMode}
            onAuthSuccess={(u) => {
              setUser(u);
              goToPage("dashboard");
              loadNotifications();
            }}
          />
        )}
      </div>

      <Footer user={user} setActivePage={(p) => goToPage(p, false)} />
      <UltaAssistant isOpen={ultaOpen} setIsOpen={setUltaOpen} />
    </div>
  );
}