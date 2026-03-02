import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useMemo } from "react";
import {
  getDailyGoal,
  getSessions,
  getTodayHours,
  getTotalHoursByCategory,
} from "../utils/storage";

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const categoryConfig = {
  study: { emoji: "📚", label: "Study", color: "bg-blue-100 text-blue-700" },
  workout: {
    emoji: "💪",
    label: "Workout",
    color: "bg-orange-100 text-orange-700",
  },
  skincare: {
    emoji: "✨",
    label: "Skincare",
    color: "bg-pink-100 text-pink-700",
  },
} as const;

export default function Dashboard() {
  const sessions = useMemo(() => getSessions(), []);
  const totals = useMemo(() => getTotalHoursByCategory(sessions), [sessions]);
  const dailyGoal = useMemo(() => getDailyGoal(), []);
  const todayStudy = useMemo(
    () => getTodayHours(sessions, "study"),
    [sessions],
  );
  const todayWorkout = useMemo(
    () => getTodayHours(sessions, "workout"),
    [sessions],
  );
  const todaySkincare = useMemo(
    () => getTodayHours(sessions, "skincare"),
    [sessions],
  );

  const recentSessions = useMemo(
    () =>
      [...sessions]
        .sort(
          (a, b) =>
            new Date(b.startTime).getTime() - new Date(a.startTime).getTime(),
        )
        .slice(0, 10),
    [sessions],
  );

  const goalProgress = Math.min((todayStudy / dailyGoal) * 100, 100);

  return (
    <div className="space-y-6">
      {/* Quote Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-400 via-pink-400 to-purple-400 p-6 text-white shadow-lg">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,white_0%,transparent_60%)]" />
        <p className="relative text-lg md:text-2xl font-bold font-display tracking-tight leading-tight">
          🔥 IMAGINE ROTTING IN BURNOUT BUT STILL SCORING HIGHER THAN EVERYONE
        </p>
        <p className="relative mt-1 text-white/70 text-sm">
          Welcome back. It's your era. 👑
        </p>
      </div>

      {/* All-Time Stats */}
      <div>
        <h2 className="text-lg font-bold font-display mb-3 text-foreground">
          📊 All-Time Stats
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(["study", "workout", "skincare"] as const).map((cat) => {
            const cfg = categoryConfig[cat];
            const allTime = totals[cat];
            const today =
              cat === "study"
                ? todayStudy
                : cat === "workout"
                  ? todayWorkout
                  : todaySkincare;
            return (
              <Card key={cat} className="border-0 shadow-card">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-3xl">{cfg.emoji}</span>
                    <div>
                      <p className="font-bold font-display text-base text-foreground">
                        {cfg.label}
                      </p>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${cfg.color}`}
                      >
                        {today.toFixed(1)}h today
                      </span>
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-foreground">
                    {allTime.toFixed(1)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    total hours
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Today's Goal */}
      <Card className="border-0 shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-base flex items-center gap-2">
            🎯 Today's Study Goal
            <span className="text-sm font-normal text-muted-foreground">
              ({todayStudy.toFixed(1)}h / {dailyGoal}h)
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={goalProgress} className="h-3 rounded-full" />
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            <span>0h</span>
            <span
              className={goalProgress >= 100 ? "text-green-600 font-bold" : ""}
            >
              {goalProgress >= 100
                ? "🎉 Goal Achieved!"
                : `${goalProgress.toFixed(0)}% complete`}
            </span>
            <span>{dailyGoal}h</span>
          </div>
        </CardContent>
      </Card>

      {/* Today's Summary */}
      <div>
        <h2 className="text-lg font-bold font-display mb-3 text-foreground">
          📅 Today's Activity
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(["study", "workout", "skincare"] as const).map((cat) => {
            const cfg = categoryConfig[cat];
            const today =
              cat === "study"
                ? todayStudy
                : cat === "workout"
                  ? todayWorkout
                  : todaySkincare;
            return (
              <Card key={cat} className="border-0 shadow-card">
                <CardContent className="p-4 flex items-center gap-3">
                  <span className="text-2xl">{cfg.emoji}</span>
                  <div>
                    <p className="text-sm text-muted-foreground">{cfg.label}</p>
                    <p className="text-xl font-bold text-foreground">
                      {today.toFixed(2)}h
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Recent Sessions */}
      <Card className="border-0 shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-base">
            📋 Recent Sessions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentSessions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-4xl mb-2">⏱️</p>
              <p className="text-sm">
                No sessions yet. Start your first timer!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 text-muted-foreground font-medium">
                      Category
                    </th>
                    <th className="text-left py-2 px-3 text-muted-foreground font-medium">
                      Date
                    </th>
                    <th className="text-left py-2 px-3 text-muted-foreground font-medium">
                      Duration
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentSessions.map((s) => {
                    const cfg = categoryConfig[s.category];
                    return (
                      <tr
                        key={s.id}
                        className="border-b border-border/50 hover:bg-accent/30 transition-colors"
                      >
                        <td className="py-2 px-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}
                          >
                            {cfg.emoji} {cfg.label}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-muted-foreground">
                          {formatDate(s.startTime)}
                        </td>
                        <td className="py-2 px-3 font-mono font-medium">
                          {formatDuration(s.durationSeconds)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
