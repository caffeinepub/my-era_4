import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useMemo, useState } from "react";
import {
  getDailyGoal,
  getHabitEntries,
  getSessions,
  getTodayHours,
  setDailyGoal,
} from "../utils/storage";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getStudyHoursInWindow(
  sessions: ReturnType<typeof getSessions>,
  startDate: Date,
  endDate: Date,
): number {
  return sessions
    .filter((s) => {
      if (s.category !== "study") return false;
      const d = new Date(s.startTime);
      return d >= startDate && d <= endDate;
    })
    .reduce((sum, s) => sum + s.durationSeconds / 3600, 0);
}

function getStudyHoursInAnyNDays(
  sessions: ReturnType<typeof getSessions>,
  n: number,
  minHours: number,
): boolean {
  // Check if any n-day window has >= minHours
  const sorted = sessions
    .filter((s) => s.category === "study")
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    );

  if (sorted.length === 0) return false;

  // Use sliding window day-based approach
  const byDay: Record<string, number> = {};
  for (const s of sorted) {
    const key = new Date(s.startTime).toDateString();
    byDay[key] = (byDay[key] ?? 0) + s.durationSeconds / 3600;
  }
  const days = Object.keys(byDay).sort(
    (a, b) => new Date(a).getTime() - new Date(b).getTime(),
  );

  for (let i = 0; i < days.length; i++) {
    const windowStart = new Date(days[i]);
    const windowEnd = new Date(windowStart);
    windowEnd.setDate(windowEnd.getDate() + n - 1);
    const total = getStudyHoursInWindow(sessions, windowStart, windowEnd);
    if (total >= minHours) return true;
  }
  return false;
}

function getWorkoutDaysInMonth(
  sessions: ReturnType<typeof getSessions>,
): number {
  const byDay = new Set<string>();
  for (const s of sessions.filter(
    (s) => s.category === "workout" && s.durationSeconds >= 3600,
  )) {
    byDay.add(new Date(s.startTime).toDateString());
  }
  return byDay.size;
}

// ─── Trophy config ────────────────────────────────────────────────────────────
const TROPHIES = [
  {
    id: "silver",
    label: "Silver Trophy",
    emoji: "🥈",
    img: "/assets/generated/trophy-silver.dim_400x400.png",
    condition: "Daily study ≥ 6 hours",
    requiredHours: 6,
  },
  {
    id: "gold",
    label: "Gold Trophy",
    emoji: "🥇",
    img: "/assets/generated/trophy-gold.dim_400x400.png",
    condition: "Daily study ≥ 8 hours",
    requiredHours: 8,
  },
  {
    id: "diamond",
    label: "Diamond Trophy",
    emoji: "💎",
    img: "/assets/generated/trophy-diamond.dim_400x400.png",
    condition: "Daily study ≥ 10 hours",
    requiredHours: 10,
  },
  {
    id: "platinum",
    label: "Platinum Trophy",
    emoji: "👑",
    img: "/assets/generated/trophy-platinum.dim_400x400.png",
    condition: "Daily study ≥ 14 hours",
    requiredHours: 14,
  },
];

// ─── Badge config ─────────────────────────────────────────────────────────────
interface BadgeConfig {
  id: string;
  label: string;
  emoji: string;
  img: string;
  condition: string;
  tier: "legendary" | "epic" | "rare" | "uncommon";
}

const BADGES: BadgeConfig[] = [
  {
    id: "outworked",
    label: "OUTWORKED EVERYONE",
    emoji: "👑",
    img: "/assets/generated/badge-outworked-everyone.dim_300x300.png",
    condition: "Study 10+ hours/day for 2 consecutive months",
    tier: "legendary",
  },
  {
    id: "peak",
    label: "PEAK PERFORMER",
    emoji: "🏔️",
    img: "/assets/generated/badge-peak-performer.dim_300x300.png",
    condition: "Study 240+ hours in a month",
    tier: "legendary",
  },
  {
    id: "beast",
    label: "ACADEMIC BEAST",
    emoji: "🦁",
    img: "/assets/generated/badge-academic-beast.dim_300x300.png",
    condition: "Study 180+ hours in a month",
    tier: "epic",
  },
  {
    id: "goated",
    label: "GOATED",
    emoji: "🐐",
    img: "/assets/generated/badge-goated.dim_300x300.png",
    condition: "Study 56+ hours in a week",
    tier: "epic",
  },
  {
    id: "disciplined",
    label: "DISCIPLINED FREAK",
    emoji: "💀",
    img: "/assets/generated/badge-disciplined-freak.dim_300x300.png",
    condition: "Study 70+ hours in a week",
    tier: "epic",
  },
  {
    id: "overachiever",
    label: "OVERACHIEVER",
    emoji: "🚀",
    img: "/assets/generated/badge-overachiever.dim_300x300.png",
    condition: "Study 80+ hours in any 10-day period",
    tier: "rare",
  },
  {
    id: "figure",
    label: "FIGURE",
    emoji: "💪",
    img: "/assets/generated/badge-figure.dim_300x300.png",
    condition: "Workout 1+ hour every day for a month",
    tier: "rare",
  },
  {
    id: "consistent",
    label: "CONSISTENT MF",
    emoji: "⏰",
    img: "/assets/generated/badge-consistent-mf.dim_300x300.png",
    condition: "Start study tracker at 4-6am daily for a month",
    tier: "rare",
  },
  {
    id: "focused",
    label: "FOCUSED",
    emoji: "🎯",
    img: "/assets/generated/badge-focused.dim_300x300.png",
    condition: "Complete daily study goal every day for a week",
    tier: "uncommon",
  },
];

const TIER_COLORS = {
  legendary: "border-amber-400 bg-gradient-to-br from-amber-50 to-yellow-50",
  epic: "border-purple-400 bg-gradient-to-br from-purple-50 to-violet-50",
  rare: "border-blue-400 bg-gradient-to-br from-blue-50 to-sky-50",
  uncommon: "border-green-400 bg-gradient-to-br from-green-50 to-emerald-50",
};

const TIER_LABELS = {
  legendary: "🟡 LEGENDARY",
  epic: "🟣 EPIC",
  rare: "🔵 RARE",
  uncommon: "🟢 UNCOMMON",
};

export default function Achievements() {
  const sessions = useMemo(() => getSessions(), []);
  const [goalInput, setGoalInput] = useState(() => String(getDailyGoal()));
  const [dailyGoal, setDailyGoalState] = useState(() => getDailyGoal());

  const todayStudy = useMemo(
    () => getTodayHours(sessions, "study"),
    [sessions],
  );
  const goalProgress = Math.min((todayStudy / dailyGoal) * 100, 100);

  const saveGoal = () => {
    const val = Number.parseFloat(goalInput);
    if (Number.isNaN(val) || val <= 0) return;
    setDailyGoal(val);
    setDailyGoalState(val);
  };

  // ─── Trophy checks ────────────────────────────────────────────────────────
  const earnedTrophyIds = useMemo(() => {
    const earned = new Set<string>();
    if (todayStudy >= 6) earned.add("silver");
    if (todayStudy >= 8) earned.add("gold");
    if (todayStudy >= 10) earned.add("diamond");
    if (todayStudy >= 14) earned.add("platinum");
    return earned;
  }, [todayStudy]);

  // ─── Badge checks ─────────────────────────────────────────────────────────
  const earnedBadgeIds = useMemo(() => {
    const earned = new Set<string>();
    const now = new Date();

    // GOATED: 56+ hours in a week
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    if (getStudyHoursInWindow(sessions, weekAgo, now) >= 56)
      earned.add("goated");

    // DISCIPLINED FREAK: 70+ hours in a week
    if (getStudyHoursInWindow(sessions, weekAgo, now) >= 70)
      earned.add("disciplined");

    // PEAK PERFORMER: 240+ hours in a month
    const monthAgo = new Date(now);
    monthAgo.setDate(monthAgo.getDate() - 30);
    if (getStudyHoursInWindow(sessions, monthAgo, now) >= 240)
      earned.add("peak");

    // ACADEMIC BEAST: 180+ hours in a month
    if (getStudyHoursInWindow(sessions, monthAgo, now) >= 180)
      earned.add("beast");

    // OVERACHIEVER: 80+ hours in any 10-day period
    if (getStudyHoursInAnyNDays(sessions, 10, 80)) earned.add("overachiever");

    // FIGURE: workout 1+ hour every day for 30 days
    if (getWorkoutDaysInMonth(sessions) >= 30) earned.add("figure");

    // CONSISTENT MF: check 4-6am study starts for 30 days
    const earlyStarts = new Set<string>();
    for (const s of sessions.filter((s) => s.category === "study")) {
      const h = new Date(s.startTime).getHours();
      if (h >= 4 && h < 6)
        earlyStarts.add(new Date(s.startTime).toDateString());
    }
    if (earlyStarts.size >= 30) earned.add("consistent");

    // FOCUSED: complete daily study goal every day for a week
    const byDay: Record<string, number> = {};
    for (const s of sessions.filter((s) => s.category === "study")) {
      const key = new Date(s.startTime).toDateString();
      byDay[key] = (byDay[key] ?? 0) + s.durationSeconds / 3600;
    }
    let focusedStreak = 0;
    const checkDay = new Date(now);
    for (let i = 0; i < 7; i++) {
      const k = checkDay.toDateString();
      if ((byDay[k] ?? 0) >= dailyGoal) focusedStreak++;
      else break;
      checkDay.setDate(checkDay.getDate() - 1);
    }
    if (focusedStreak >= 7) earned.add("focused");

    // OUTWORKED EVERYONE: 10+ hours every day for 60 days
    let outworkedStreak = 0;
    const checkO = new Date(now);
    for (let i = 0; i < 60; i++) {
      const k = checkO.toDateString();
      if ((byDay[k] ?? 0) >= 10) outworkedStreak++;
      else break;
      checkO.setDate(checkO.getDate() - 1);
    }
    if (outworkedStreak >= 60) earned.add("outworked");

    return earned;
  }, [sessions, dailyGoal]);

  return (
    <div className="space-y-6">
      {/* Quote */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 p-6 text-white shadow-lg">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,white_0%,transparent_60%)]" />
        <p className="relative text-xl md:text-3xl font-bold font-display tracking-tight leading-tight">
          👑 YOU CAN NEVER BEAT ME IN THIS ACADEMIC SHIT
        </p>
        <p className="relative mt-1 text-white/70 text-sm">
          Earned trophies and badges prove it 🏆
        </p>
      </div>

      {/* Daily Goal */}
      <Card className="border-0 shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-base">
            🎯 Daily Study Goal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              type="number"
              min="1"
              max="24"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              className="w-32"
              placeholder="Hours"
            />
            <Button onClick={saveGoal}>Set Goal</Button>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>
                Today: {todayStudy.toFixed(1)}h / {dailyGoal}h
              </span>
              <span
                className={
                  goalProgress >= 100
                    ? "text-green-600 font-bold"
                    : "text-muted-foreground"
                }
              >
                {goalProgress >= 100
                  ? "🎉 CRUSHED IT!"
                  : `${goalProgress.toFixed(0)}%`}
              </span>
            </div>
            <Progress value={goalProgress} className="h-3 rounded-full" />
          </div>
        </CardContent>
      </Card>

      {/* Trophies */}
      <div>
        <h2 className="text-lg font-bold font-display mb-4 flex items-center gap-2">
          🏆 Trophy Collection
          <span className="text-sm font-normal text-muted-foreground">
            ({earnedTrophyIds.size}/{TROPHIES.length} earned today)
          </span>
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {TROPHIES.map((t) => {
            const earned = earnedTrophyIds.has(t.id);
            return (
              <Card
                key={t.id}
                className={`border-0 shadow-card text-center overflow-hidden transition-all duration-300 ${
                  earned ? "ring-2 ring-amber-400" : ""
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex justify-center mb-3">
                    <img
                      src={t.img}
                      alt={t.label}
                      className={`w-32 h-32 object-contain ${earned ? "trophy-earned" : "trophy-locked"}`}
                    />
                  </div>
                  <p className="font-bold font-display text-sm">
                    {t.emoji} {t.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t.condition}
                  </p>
                  <div
                    className={`mt-2 text-xs font-bold px-2 py-1 rounded-full ${
                      earned
                        ? "bg-amber-100 text-amber-700"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {earned ? "✨ EARNED!" : "🔒 Locked"}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Badges */}
      <div>
        <h2 className="text-lg font-bold font-display mb-4 flex items-center gap-2">
          🏅 Badge Collection
          <span className="text-sm font-normal text-muted-foreground">
            ({earnedBadgeIds.size}/{BADGES.length} earned)
          </span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGES.map((badge) => {
            const earned = earnedBadgeIds.has(badge.id);
            return (
              <Card
                key={badge.id}
                className={`border-2 shadow-card transition-all duration-300 ${
                  earned ? TIER_COLORS[badge.tier] : "border-border bg-card"
                }`}
              >
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="flex-shrink-0">
                    <img
                      src={badge.img}
                      alt={badge.label}
                      className={`w-20 h-20 object-contain rounded-full ${
                        earned ? "badge-earned" : "badge-locked"
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold mb-1 text-muted-foreground">
                      {TIER_LABELS[badge.tier]}
                    </div>
                    <p className="font-bold font-display text-sm leading-tight">
                      {badge.emoji} {badge.label}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 leading-tight">
                      {badge.condition}
                    </p>
                    <div
                      className={`mt-2 inline-block text-xs font-bold px-2 py-0.5 rounded-full ${
                        earned
                          ? "bg-white/80 text-green-700"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {earned ? "✅ EARNED!" : "🔒 Locked"}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
