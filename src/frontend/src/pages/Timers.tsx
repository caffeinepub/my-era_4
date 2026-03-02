import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCallback, useEffect, useState } from "react";
import type { Category, Session } from "../types";
import {
  addSession,
  getElapsedSeconds,
  getSessions,
  getTimer,
  setTimer,
} from "../utils/storage";

const CATEGORIES: {
  key: Category;
  emoji: string;
  label: string;
  color: string;
  bg: string;
}[] = [
  {
    key: "study",
    emoji: "📚",
    label: "Study",
    color: "text-blue-600",
    bg: "bg-blue-50 border-blue-200",
  },
  {
    key: "workout",
    emoji: "💪",
    label: "Workout",
    color: "text-orange-600",
    bg: "bg-orange-50 border-orange-200",
  },
  {
    key: "skincare",
    emoji: "✨",
    label: "Skincare",
    color: "text-pink-600",
    bg: "bg-pink-50 border-pink-200",
  },
];

function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

const catColorMap = {
  study: "bg-blue-100 text-blue-700",
  workout: "bg-orange-100 text-orange-700",
  skincare: "bg-pink-100 text-pink-700",
};

function TimerCard({
  category,
  onSessionAdded,
}: { category: (typeof CATEGORIES)[0]; onSessionAdded: () => void }) {
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  // Load initial state from localStorage
  useEffect(() => {
    const state = getTimer(category.key);
    setIsRunning(state.isRunning);
    setElapsed(getElapsedSeconds(state));
  }, [category.key]);

  // Update display every second
  useEffect(() => {
    const interval = setInterval(() => {
      const state = getTimer(category.key);
      setElapsed(getElapsedSeconds(state));
      setIsRunning(state.isRunning);
    }, 1000);
    return () => clearInterval(interval);
  }, [category.key]);

  const handleStart = useCallback(() => {
    const state = getTimer(category.key);
    const newState = {
      startTimestamp: Date.now(),
      accumulated: state.accumulated,
      isRunning: true,
    };
    setTimer(category.key, newState);
    setIsRunning(true);
  }, [category.key]);

  const handleStop = useCallback(() => {
    const state = getTimer(category.key);
    if (!state.isRunning) return;

    const finalDuration = getElapsedSeconds(state);
    const now = new Date();
    const startTime = new Date(state.startTimestamp - state.accumulated * 1000);

    const session: Session = {
      id: `${category.key}_${Date.now()}`,
      category: category.key,
      startTime: startTime.toISOString(),
      endTime: now.toISOString(),
      durationSeconds: finalDuration,
    };

    if (finalDuration >= 1) {
      addSession(session);
    }

    setTimer(category.key, {
      startTimestamp: 0,
      accumulated: 0,
      isRunning: false,
    });
    setElapsed(0);
    setIsRunning(false);
    onSessionAdded();
  }, [category.key, onSessionAdded]);

  const handleReset = useCallback(() => {
    setTimer(category.key, {
      startTimestamp: 0,
      accumulated: 0,
      isRunning: false,
    });
    setElapsed(0);
    setIsRunning(false);
  }, [category.key]);

  return (
    <Card
      className={`border-2 shadow-card ${isRunning ? category.bg : "border-border"} transition-all duration-300`}
    >
      <CardHeader className="pb-2">
        <CardTitle className="font-display flex items-center gap-2 text-lg">
          <span className="text-3xl">{category.emoji}</span>
          <span>{category.label}</span>
          {isRunning && (
            <span className="ml-auto flex items-center gap-1.5">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs font-normal text-green-600">
                RUNNING
              </span>
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Digital clock */}
        <div className="text-center">
          <div
            className={`timer-display text-5xl md:text-6xl font-bold tracking-widest ${
              isRunning ? category.color : "text-muted-foreground"
            } transition-colors`}
          >
            {formatElapsed(elapsed)}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-2 justify-center">
          {!isRunning ? (
            <Button
              onClick={handleStart}
              size="lg"
              className="flex-1 font-bold text-base rounded-xl"
            >
              ▶ Start
            </Button>
          ) : (
            <Button
              onClick={handleStop}
              size="lg"
              variant="destructive"
              className="flex-1 font-bold text-base rounded-xl"
            >
              ⏹ Stop & Log
            </Button>
          )}
          <Button
            onClick={handleReset}
            size="lg"
            variant="outline"
            className="rounded-xl px-4"
            disabled={isRunning}
          >
            ↺
          </Button>
        </div>

        {isRunning && (
          <p className="text-xs text-center text-muted-foreground">
            ⚡ Timer runs in background — keep grinding!
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default function Timers() {
  const [sessions, setSessions] = useState(() => getSessions());
  const [filterTab, setFilterTab] = useState<"all" | Category>("all");

  const refreshSessions = useCallback(() => {
    setSessions(getSessions());
  }, []);

  const filteredSessions = sessions
    .filter((s) => filterTab === "all" || s.category === filterTab)
    .sort(
      (a, b) =>
        new Date(b.startTime).getTime() - new Date(a.startTime).getTime(),
    );

  return (
    <div className="space-y-6">
      {/* Quote */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 p-6 text-white shadow-lg">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,white_0%,transparent_60%)]" />
        <p className="relative text-lg md:text-2xl font-bold font-display tracking-tight leading-tight">
          💪 EVERYTHING IS HARD BEFORE IT BECOMES EASY
        </p>
        <p className="relative mt-1 text-white/70 text-sm">
          Your timers persist even when you switch tabs ⚡
        </p>
      </div>

      {/* Timer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CATEGORIES.map((cat) => (
          <TimerCard
            key={cat.key}
            category={cat}
            onSessionAdded={refreshSessions}
          />
        ))}
      </div>

      {/* Session History */}
      <div>
        <h2 className="text-lg font-bold font-display mb-3">
          📋 Session History
        </h2>
        <Tabs
          value={filterTab}
          onValueChange={(v) => setFilterTab(v as typeof filterTab)}
        >
          <TabsList className="mb-4">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="study">📚 Study</TabsTrigger>
            <TabsTrigger value="workout">💪 Workout</TabsTrigger>
            <TabsTrigger value="skincare">✨ Skincare</TabsTrigger>
          </TabsList>

          {["all", "study", "workout", "skincare"].map((tab) => (
            <TabsContent key={tab} value={tab}>
              <Card className="border-0 shadow-card">
                <CardContent className="p-0">
                  {filteredSessions.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground">
                      <p className="text-4xl mb-2">📭</p>
                      <p className="text-sm">No sessions logged yet</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border bg-muted/30">
                            <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                              Category
                            </th>
                            <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                              Date
                            </th>
                            <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                              Start Time
                            </th>
                            <th className="text-left py-3 px-4 text-muted-foreground font-medium">
                              Duration
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredSessions.map((s) => (
                            <tr
                              key={s.id}
                              className="border-b border-border/40 hover:bg-accent/20 transition-colors"
                            >
                              <td className="py-2.5 px-4">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${catColorMap[s.category]}`}
                                >
                                  {
                                    CATEGORIES.find((c) => c.key === s.category)
                                      ?.emoji
                                  }{" "}
                                  {s.category}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 text-muted-foreground">
                                {formatDate(s.startTime)}
                              </td>
                              <td className="py-2.5 px-4 text-muted-foreground font-mono">
                                {formatTime(s.startTime)}
                              </td>
                              <td className="py-2.5 px-4 font-medium font-mono">
                                {formatDuration(s.durationSeconds)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
