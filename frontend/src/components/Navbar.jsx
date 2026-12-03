import React, { useState } from "react";
import { LayoutDashboard, LogOut, LogIn, Sun, Moon, Menu, X } from "lucide-react";
import NotificationBell from "./NotificationBell";
import SonarLogo from "./SonarLogo";

export default function Navbar({
  user,
  activePage,
  setActivePage,
  notifications,
  onMarkAllRead,
  onLogout,
  theme,
  toggleTheme,
  onOpenUlta,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigate = (page) => {
    setActivePage(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-white/85 dark:bg-gradient-to-r dark:from-[#020a06]/90 dark:via-[#061c12]/90 dark:to-[#020a06]/90 border-b border-zinc-200 dark:border-emerald-900/50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <button onClick={() => navigate("landing")} className="flex items-center gap-3 text-left group">
          <SonarLogo className="w-9 h-9 transition-transform duration-300 group-hover:scale-105" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-logo font-extrabold text-lg sm:text-xl tracking-[0.18em] text-zinc-900 dark:text-white">
                SONAR
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                LIVE
              </span>
            </div>
            <span className="hidden sm:block text-[11px] font-mono text-zinc-500 dark:text-emerald-200/60 -mt-0.5">
              by PROJECT:ULTA
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => navigate("landing")}
            className={`btn-slide-neon px-3.5 py-1.5 rounded-lg text-sm font-display font-semibold border ${
              activePage === "landing"
                ? "bg-zinc-900 text-white border-zinc-900 dark:bg-emerald-700 dark:text-white dark:border-emerald-500/50"
                : "border-transparent text-zinc-600 dark:text-zinc-300"
            }`}
          >
            Home
          </button>

          <button
            onClick={() => navigate("offers")}
            className={`btn-slide-neon px-3.5 py-1.5 rounded-lg text-sm font-display font-semibold border ${
              activePage === "offers"
                ? "bg-zinc-900 text-white border-zinc-900 dark:bg-emerald-700 dark:text-white dark:border-emerald-500/50"
                : "border-transparent text-zinc-600 dark:text-zinc-300"
            }`}
          >
            Explore
          </button>

          <button
            onClick={() => navigate("ml-engine")}
            className={`btn-slide-neon px-3.5 py-1.5 rounded-lg text-sm font-display font-semibold border ${
              activePage === "ml-engine"
                ? "bg-zinc-900 text-white border-zinc-900 dark:bg-emerald-700 dark:text-white dark:border-emerald-500/50"
                : "border-transparent text-zinc-600 dark:text-zinc-300"
            }`}
          >
            ML Engine
          </button>

          <button
            onClick={onOpenUlta}
            className="btn-slide-neon px-3.5 py-1.5 rounded-lg text-sm font-display font-semibold border border-transparent text-zinc-600 dark:text-zinc-300"
          >
            ULTA AI
          </button>

          {user && (
            <button
              onClick={() => navigate("dashboard")}
              className={`btn-slide-neon flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-display font-semibold border ${
                activePage === "dashboard"
                  ? "bg-zinc-900 text-white border-zinc-900 dark:bg-emerald-700 dark:text-white dark:border-emerald-500/50"
                  : "border-transparent text-zinc-600 dark:text-zinc-300"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>
          )}

          <button
            onClick={toggleTheme}
            className="btn-slide-neon p-2 rounded-lg border border-zinc-200 dark:border-emerald-900/60 bg-white dark:bg-[#05160e] text-zinc-700 dark:text-emerald-200"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <>
              <NotificationBell notifications={notifications} onMarkAllRead={onMarkAllRead} />
              <button
                onClick={onLogout}
                className="btn-slide-neon flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border border-zinc-200 dark:border-emerald-900/60 bg-white dark:bg-[#05160e] text-zinc-700 dark:text-emerald-200"
              >
                <LogOut className="w-3.5 h-3.5" />
                {user.username}
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate("auth")}
              className="btn-slide-neon flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-display font-semibold bg-zinc-900 text-white dark:bg-emerald-700 dark:text-white border border-transparent dark:border-emerald-500/40"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-zinc-200 dark:border-emerald-900/60 text-zinc-700 dark:text-emerald-200"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          {user && <NotificationBell notifications={notifications} onMarkAllRead={onMarkAllRead} />}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="p-2 rounded-lg border border-zinc-200 dark:border-emerald-900/60 text-zinc-700 dark:text-emerald-200"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-200 dark:border-emerald-900/50 bg-white dark:bg-[#04120b] px-4 py-3 space-y-2">
          <button
            onClick={() => navigate("landing")}
            className="btn-slide-neon block w-full text-left px-3 py-2.5 rounded-lg text-sm font-display font-semibold border border-transparent"
          >
            Home
          </button>
          <button
            onClick={() => navigate("offers")}
            className="btn-slide-neon block w-full text-left px-3 py-2.5 rounded-lg text-sm font-display font-semibold border border-transparent"
          >
            Explore Student Offers
          </button>
          <button
            onClick={() => navigate("ml-engine")}
            className="btn-slide-neon block w-full text-left px-3 py-2.5 rounded-lg text-sm font-display font-semibold border border-transparent"
          >
            ML Engine
          </button>
          <button
            onClick={() => {
              setMobileOpen(false);
              onOpenUlta();
            }}
            className="btn-slide-neon block w-full text-left px-3 py-2.5 rounded-lg text-sm font-display font-semibold border border-transparent"
          >
            Ask ULTA AI Help
          </button>
          {user ? (
            <>
              <button
                onClick={() => navigate("dashboard")}
                className="btn-slide-neon block w-full text-left px-3 py-2.5 rounded-lg text-sm font-display font-semibold border border-transparent"
              >
                Dashboard
              </button>
              <button
                onClick={() => {
                  onLogout();
                  setMobileOpen(false);
                }}
                className="btn-slide-neon block w-full text-left px-3 py-2.5 rounded-lg text-sm font-display font-semibold text-rose-600 dark:text-rose-400 border border-transparent"
              >
                Sign Out ({user.username})
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate("auth")}
              className="btn-slide-neon block w-full text-left px-3 py-2.5 rounded-lg text-sm font-display font-semibold bg-zinc-900 text-white dark:bg-emerald-700 dark:text-white border border-transparent"
            >
              Sign In / Register
            </button>
          )}
        </div>
      )}
    </header>
  );
}