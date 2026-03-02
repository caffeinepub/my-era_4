import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { toast } from "sonner";
import type { ThemeName } from "../types";
import {
  clearAllData,
  getSessions,
  getTheme,
  getTotalHoursByCategory,
  saveTheme,
} from "../utils/storage";

const THEMES: {
  id: ThemeName;
  label: string;
  emoji: string;
  preview: string;
}[] = [
  {
    id: "light",
    label: "Default White",
    emoji: "☀️",
    preview: "bg-white border-gray-200",
  },
  {
    id: "dark",
    label: "Dark Mode",
    emoji: "🌙",
    preview: "bg-gray-900 border-gray-700",
  },
  {
    id: "purple",
    label: "Purple Dream",
    emoji: "🔮",
    preview: "bg-purple-50 border-purple-200",
  },
  {
    id: "ocean",
    label: "Ocean Blue",
    emoji: "🌊",
    preview: "bg-blue-50 border-blue-200",
  },
];

interface SettingsProps {
  currentTheme: ThemeName;
  onThemeChange: (theme: ThemeName) => void;
}

export default function Settings({
  currentTheme,
  onThemeChange,
}: SettingsProps) {
  const [selectedTheme, setSelectedTheme] = useState<ThemeName>(currentTheme);

  const sessions = getSessions();
  const totals = getTotalHoursByCategory(sessions);

  const applyTheme = (theme: ThemeName) => {
    setSelectedTheme(theme);
    onThemeChange(theme);
    saveTheme(theme);
    toast.success(
      `Theme changed to ${THEMES.find((t) => t.id === theme)?.label}`,
    );
  };

  const handleClearData = () => {
    clearAllData();
    toast.success("All data cleared! Starting fresh 🌱");
    setTimeout(() => window.location.reload(), 1000);
  };

  const exportData = () => {
    const data: Record<string, unknown> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith("myera_")) {
        try {
          data[key] = JSON.parse(localStorage.getItem(key) ?? "null");
        } catch {
          data[key] = localStorage.getItem(key);
        }
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `myera-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data exported! 💾");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-gray-600 via-slate-600 to-zinc-600 p-6 text-white shadow-lg">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,white_0%,transparent_60%)]" />
        <p className="relative text-2xl font-bold font-display">⚙️ Settings</p>
        <p className="relative mt-1 text-white/70 text-sm">
          Customize your MY ERA experience
        </p>
      </div>

      {/* App Identity */}
      <Card className="border-0 shadow-card">
        <CardContent className="p-6 flex items-center gap-4">
          <div className="text-5xl">👑</div>
          <div>
            <h1 className="text-3xl font-bold font-display">MY ERA</h1>
            <p className="text-muted-foreground text-sm">
              Your personal performance tracking system
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Version 1.0 • All data stored locally 🔒
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Theme Switcher */}
      <Card className="border-0 shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-base">🎨 Theme</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {THEMES.map((theme) => (
              <button
                type="button"
                key={theme.id}
                onClick={() => applyTheme(theme.id)}
                className={`p-3 rounded-xl border-2 transition-all text-left ${
                  selectedTheme === theme.id
                    ? "border-primary ring-2 ring-primary/30 scale-105"
                    : "border-border hover:border-primary/50"
                } ${theme.preview}`}
              >
                <div className="text-2xl mb-1">{theme.emoji}</div>
                <div
                  className={`text-xs font-bold ${theme.id === "dark" ? "text-white" : "text-foreground"}`}
                >
                  {theme.label}
                </div>
                {selectedTheme === theme.id && (
                  <div className="text-xs text-primary font-medium mt-1">
                    ✓ Active
                  </div>
                )}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Stats Summary */}
      <Card className="border-0 shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-base">
            📊 Your Stats Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-blue-50 rounded-xl">
              <p className="text-2xl font-bold text-blue-700">
                {totals.study.toFixed(1)}h
              </p>
              <p className="text-xs text-blue-600 mt-1">📚 Study</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-xl">
              <p className="text-2xl font-bold text-orange-700">
                {totals.workout.toFixed(1)}h
              </p>
              <p className="text-xs text-orange-600 mt-1">💪 Workout</p>
            </div>
            <div className="p-3 bg-pink-50 rounded-xl">
              <p className="text-2xl font-bold text-pink-700">
                {totals.skincare.toFixed(1)}h
              </p>
              <p className="text-xs text-pink-600 mt-1">✨ Skincare</p>
            </div>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-3">
            {sessions.length} total sessions logged
          </p>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card className="border-0 shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-base">
            💾 Data Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
            <div>
              <p className="font-medium text-sm">Export All Data</p>
              <p className="text-xs text-muted-foreground">
                Download a backup of all your progress
              </p>
            </div>
            <Button onClick={exportData} variant="outline" size="sm">
              📥 Export
            </Button>
          </div>

          <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
            <div>
              <p className="font-medium text-sm text-red-700">Clear All Data</p>
              <p className="text-xs text-red-500">
                This action cannot be undone
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  🗑️ Clear
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete all your sessions, habits,
                    badges, vision board, and settings. This action cannot be
                    undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleClearData}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Yes, clear everything
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card className="border-0 shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-base">
            ℹ️ About MY ERA
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>🚀 MY ERA is your personal performance tracking system</p>
          <p>💾 All data is stored locally on your device — 100% private</p>
          <p>
            ⏱️ Timers use timestamp-based tracking — they continue even when you
            switch tabs
          </p>
          <p>📊 Charts update automatically as you log sessions</p>
          <p>
            🏆 Achievements are calculated in real-time from your session
            history
          </p>
          <p>🌟 Keep grinding. This is YOUR era.</p>
        </CardContent>
      </Card>
    </div>
  );
}
