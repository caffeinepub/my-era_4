import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import type { ThemeName } from "./types";
import { getTheme, saveTheme } from "./utils/storage";

import Achievements from "./pages/Achievements";
import Analysis from "./pages/Analysis";
import Dashboard from "./pages/Dashboard";
import Habits from "./pages/Habits";
import Levels from "./pages/Levels";
import Settings from "./pages/Settings";
import Timers from "./pages/Timers";
import VisionBoard from "./pages/VisionBoard";

type PageId =
  | "dashboard"
  | "timers"
  | "habits"
  | "analysis"
  | "achievements"
  | "levels"
  | "visionboard"
  | "settings";

const NAV_ITEMS: { id: PageId; emoji: string; label: string }[] = [
  { id: "dashboard", emoji: "🏠", label: "Dashboard" },
  { id: "timers", emoji: "⏱️", label: "Timers" },
  { id: "habits", emoji: "📋", label: "Habits" },
  { id: "analysis", emoji: "📊", label: "Analysis" },
  { id: "achievements", emoji: "🏆", label: "Achievements" },
  { id: "levels", emoji: "⚡", label: "Levels" },
  { id: "visionboard", emoji: "🌠", label: "Vision Board" },
  { id: "settings", emoji: "⚙️", label: "Settings" },
];

function applyThemeClass(theme: ThemeName) {
  const root = document.documentElement;
  root.classList.remove("dark", "theme-purple", "theme-ocean");
  if (theme === "dark") root.classList.add("dark");
  else if (theme === "purple") root.classList.add("theme-purple");
  else if (theme === "ocean") root.classList.add("theme-ocean");
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeName>(() => getTheme());

  useEffect(() => {
    applyThemeClass(theme);
  }, [theme]);

  const handleThemeChange = (t: ThemeName) => {
    setTheme(t);
    applyThemeClass(t);
    saveTheme(t);
  };

  const navigate = (page: PageId) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setSidebarOpen(false)}
          role="button"
          tabIndex={0}
          aria-label="Close sidebar"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:sticky top-0 left-0 h-screen z-40
          w-64 flex-shrink-0 flex flex-col
          bg-card border-r border-border shadow-sm
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* Logo */}
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <span className="text-3xl">👑</span>
            <div>
              <h1 className="text-xl font-bold font-display tracking-tight">
                MY ERA
              </h1>
              <p className="text-xs text-muted-foreground">
                Your peak performance
              </p>
            </div>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {NAV_ITEMS.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left
                transition-all duration-150 mb-0.5 group
                ${
                  activePage === item.id
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-foreground/70 hover:bg-accent hover:text-foreground"
                }
              `}
              aria-current={activePage === item.id ? "page" : undefined}
            >
              <span className="text-xl transition-transform group-hover:scale-110">
                {item.emoji}
              </span>
              <span className="text-sm font-medium">{item.label}</span>
              {activePage === item.id && (
                <span className="ml-auto w-1.5 h-1.5 bg-primary rounded-full" />
              )}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border">
          <p className="text-xs text-muted-foreground text-center">
            🌟 Keep grinding. This is your era.
          </p>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Mobile header */}
        <header className="sticky top-0 z-20 md:hidden bg-card/80 backdrop-blur-sm border-b border-border px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-accent transition-colors"
            aria-label="Toggle menu"
          >
            <svg
              role="img"
              aria-label={sidebarOpen ? "Close menu" : "Open menu"}
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              {sidebarOpen ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>
          <span className="text-lg font-bold font-display">
            {NAV_ITEMS.find((i) => i.id === activePage)?.emoji}{" "}
            {activePage === "dashboard"
              ? "MY ERA"
              : NAV_ITEMS.find((i) => i.id === activePage)?.label}
          </span>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6 max-w-6xl mx-auto w-full">
          {activePage === "dashboard" && <Dashboard />}
          {activePage === "timers" && <Timers />}
          {activePage === "habits" && <Habits />}
          {activePage === "analysis" && <Analysis />}
          {activePage === "achievements" && <Achievements />}
          {activePage === "levels" && <Levels />}
          {activePage === "visionboard" && <VisionBoard />}
          {activePage === "settings" && (
            <Settings currentTheme={theme} onThemeChange={handleThemeChange} />
          )}
        </main>

        {/* Footer */}
        <footer className="py-4 px-6 text-center border-t border-border">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>

      <Toaster richColors position="top-right" />
    </div>
  );
}
