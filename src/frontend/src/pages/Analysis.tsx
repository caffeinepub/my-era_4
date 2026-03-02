import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getHabitEntries, getHabits, getSessions } from "../utils/storage";

function getLast30Days(): Date[] {
  const days: Date[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    days.push(d);
  }
  return days;
}

function getWeeksData(sessions: ReturnType<typeof getSessions>) {
  const weeks: { week: string; hours: number }[] = [];
  for (let w = 7; w >= 0; w--) {
    const end = new Date();
    end.setDate(end.getDate() - w * 7);
    end.setHours(23, 59, 59, 999);
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    const hours = sessions
      .filter((s) => {
        if (s.category !== "study") return false;
        const d = new Date(s.startTime);
        return d >= start && d <= end;
      })
      .reduce((sum, s) => sum + s.durationSeconds / 3600, 0);

    weeks.push({
      week: `W${8 - w}`,
      hours: Number.parseFloat(hours.toFixed(2)),
    });
  }
  return weeks;
}

function formatShortDate(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function Analysis() {
  const sessions = useMemo(() => getSessions(), []);
  const habits = useMemo(() => getHabits(), []);
  const last30 = useMemo(() => getLast30Days(), []);
  const today = new Date();
  const yearMonthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const habitEntries = useMemo(
    () => getHabitEntries(yearMonthKey),
    [yearMonthKey],
  );

  // Study hours per day (last 30 days)
  const studyBarData = useMemo(() => {
    return last30.map((day) => {
      const hours = sessions
        .filter((s) => {
          if (s.category !== "study") return false;
          const d = new Date(s.startTime);
          return d.toDateString() === day.toDateString();
        })
        .reduce((sum, s) => sum + s.durationSeconds / 3600, 0);
      return {
        date: formatShortDate(day),
        hours: Number.parseFloat(hours.toFixed(2)),
      };
    });
  }, [sessions, last30]);

  // Workout + Skincare hours per day (last 30 days)
  const activityLineData = useMemo(() => {
    return last30.map((day) => {
      const workout = sessions
        .filter(
          (s) =>
            s.category === "workout" &&
            new Date(s.startTime).toDateString() === day.toDateString(),
        )
        .reduce((sum, s) => sum + s.durationSeconds / 3600, 0);
      const skincare = sessions
        .filter(
          (s) =>
            s.category === "skincare" &&
            new Date(s.startTime).toDateString() === day.toDateString(),
        )
        .reduce((sum, s) => sum + s.durationSeconds / 3600, 0);
      return {
        date: formatShortDate(day),
        workout: Number.parseFloat(workout.toFixed(2)),
        skincare: Number.parseFloat(skincare.toFixed(2)),
      };
    });
  }, [sessions, last30]);

  // Weekly study trend
  const weeklyData = useMemo(() => getWeeksData(sessions), [sessions]);

  // Habit completion rates (this month)
  const habitPieData = useMemo(() => {
    const daysThisMonth = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0,
    ).getDate();
    return habits.map((h) => {
      const row = habitEntries[h.id] ?? {};
      const complete = Object.values(row).filter(
        (v) => v === "complete",
      ).length;
      const pct = Math.round((complete / daysThisMonth) * 100);
      return { name: h.name, value: pct };
    });
  }, [habits, habitEntries, today]);

  // Stats
  const stats = useMemo(() => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - 7);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const weekStudy = sessions
      .filter(
        (s) => s.category === "study" && new Date(s.startTime) >= weekStart,
      )
      .reduce((sum, s) => sum + s.durationSeconds / 3600, 0);

    const monthStudy = sessions
      .filter(
        (s) => s.category === "study" && new Date(s.startTime) >= monthStart,
      )
      .reduce((sum, s) => sum + s.durationSeconds / 3600, 0);

    // Best day
    const byDay: Record<string, number> = {};
    for (const s of sessions.filter((s) => s.category === "study")) {
      const key = new Date(s.startTime).toDateString();
      byDay[key] = (byDay[key] ?? 0) + s.durationSeconds / 3600;
    }
    const bestDay = Math.max(0, ...Object.values(byDay));

    // Current streak (consecutive days with study, ending today)
    let streak = 0;
    const check = new Date();
    check.setHours(0, 0, 0, 0);
    for (let i = 0; i < 365; i++) {
      const key = check.toDateString();
      if ((byDay[key] ?? 0) > 0) {
        streak++;
        check.setDate(check.getDate() - 1);
      } else {
        break;
      }
    }

    return {
      weekStudy: weekStudy.toFixed(1),
      monthStudy: monthStudy.toFixed(1),
      bestDay: bestDay.toFixed(1),
      streak,
    };
  }, [sessions]);

  const PIE_COLORS = [
    "#f97316",
    "#3b82f6",
    "#10b981",
    "#8b5cf6",
    "#ec4899",
    "#f59e0b",
  ];

  return (
    <div className="space-y-6">
      {/* Quote */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 p-6 text-white shadow-lg">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,white_0%,transparent_60%)]" />
        <p className="relative text-lg md:text-2xl font-bold font-display tracking-tight leading-tight">
          📈 RESULT RESPECTS CONSISTENCY
        </p>
        <p className="relative mt-1 text-white/70 text-sm">
          Your data never lies. Keep going 🧠
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "This Week",
            value: `${stats.weekStudy}h`,
            emoji: "📅",
            color: "bg-blue-50 text-blue-700",
          },
          {
            label: "This Month",
            value: `${stats.monthStudy}h`,
            emoji: "📆",
            color: "bg-purple-50 text-purple-700",
          },
          {
            label: "Best Day",
            value: `${stats.bestDay}h`,
            emoji: "🏆",
            color: "bg-amber-50 text-amber-700",
          },
          {
            label: "Study Streak",
            value: `${stats.streak} days`,
            emoji: "🔥",
            color: "bg-orange-50 text-orange-700",
          },
        ].map((s) => (
          <Card key={s.label} className="border-0 shadow-card">
            <CardContent className="p-4">
              <p className="text-2xl mb-1">{s.emoji}</p>
              <p className="text-xl font-bold text-foreground">{s.value}</p>
              <p
                className={`text-xs px-2 py-0.5 rounded-full inline-block font-medium mt-1 ${s.color}`}
              >
                {s.label}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Study Hours Bar Chart */}
      <Card className="border-0 shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="font-display text-base">
            📚 Study Hours — Last 30 Days
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={studyBarData}
              margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.9 0.005 80)"
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10 }}
                tickLine={false}
                interval={4}
              />
              <YAxis tick={{ fontSize: 10 }} tickLine={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: "0.5rem",
                  border: "1px solid oklch(0.9 0.005 80)",
                  fontSize: 12,
                }}
                formatter={(v) => [`${v}h`, "Study"]}
              />
              <Bar
                dataKey="hours"
                fill="oklch(0.62 0.18 28)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Workout + Skincare Line Chart */}
      <Card className="border-0 shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="font-display text-base">
            💪✨ Workout & Skincare — Last 30 Days
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart
              data={activityLineData}
              margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.9 0.005 80)"
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10 }}
                tickLine={false}
                interval={4}
              />
              <YAxis tick={{ fontSize: 10 }} tickLine={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: "0.5rem",
                  border: "1px solid oklch(0.9 0.005 80)",
                  fontSize: 12,
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="workout"
                stroke="#f97316"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="skincare"
                stroke="#ec4899"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Weekly Study Trend */}
      <Card className="border-0 shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="font-display text-base">
            📊 Weekly Study Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart
              data={weeklyData}
              margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.9 0.005 80)"
              />
              <XAxis dataKey="week" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  borderRadius: "0.5rem",
                  border: "1px solid oklch(0.9 0.005 80)",
                  fontSize: 12,
                }}
                formatter={(v) => [`${v}h`, "Study"]}
              />
              <Line
                type="monotone"
                dataKey="hours"
                stroke="#8b5cf6"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Habit Completion Pie */}
      <Card className="border-0 shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="font-display text-base">
            🌱 Habit Completion Rate — This Month
          </CardTitle>
        </CardHeader>
        <CardContent>
          {habitPieData.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-3xl mb-2">📋</p>
              <p className="text-sm">Add habits to see your completion rate</p>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row items-center gap-4">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={habitPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {habitPieData.map((h, idx) => (
                      <Cell
                        key={h.name}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v}%`, "Completion"]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <div className="w-full md:w-auto space-y-2">
                {habitPieData.map((h, idx) => (
                  <div key={h.name} className="flex items-center gap-2 text-sm">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: PIE_COLORS[idx % PIE_COLORS.length],
                      }}
                    />
                    <span className="truncate max-w-[150px]">{h.name}</span>
                    <span className="ml-auto font-bold">{h.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Best Version Progress */}
      <Card className="border-0 shadow-card bg-gradient-to-br from-amber-50 to-orange-50">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-base">
            🌟 Best Version Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            {
              label: "Study Consistency",
              value: Math.min(100, stats.streak * 3.33),
              emoji: "📚",
            },
            {
              label: "Weekly Output",
              value: Math.min(
                100,
                (Number.parseFloat(stats.weekStudy) / 70) * 100,
              ),
              emoji: "⚡",
            },
            {
              label: "Monthly Output",
              value: Math.min(
                100,
                (Number.parseFloat(stats.monthStudy) / 240) * 100,
              ),
              emoji: "🔥",
            },
          ].map((metric) => (
            <div key={metric.label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="flex items-center gap-1 font-medium">
                  {metric.emoji} {metric.label}
                </span>
                <span className="text-muted-foreground">
                  {Math.round(metric.value)}%
                </span>
              </div>
              <div className="h-2 bg-white/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-700"
                  style={{ width: `${metric.value}%` }}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
