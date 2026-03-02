import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useMemo } from "react";
import { getLevelBatches, getSessions } from "../utils/storage";

const LEVEL_NAMES = [
  "THE AWAKENING",
  "GRINDING BEGINS",
  "NO DAYS OFF",
  "RISING FORCE",
  "LOCKED IN",
  "THE HUNGER",
  "UNSTOPPABLE",
  "BEYOND LIMITS",
  "OBSESSED",
  "ELITE STUDENT",
  "WAR MODE",
  "THE MACHINE",
  "UNTOUCHABLE",
  "DARK HORSE",
  "LEGEND IN MAKING",
  "FEARED BY ALL",
  "THE CHOSEN ONE",
  "APEX PREDATOR",
  "GOD MODE",
  "MY ERA COMPLETE",
];

const LEVEL_EMOJIS = [
  "🌅",
  "⚡",
  "🔥",
  "💫",
  "🔒",
  "😤",
  "🚂",
  "🌌",
  "🧠",
  "🎓",
  "⚔️",
  "🤖",
  "👻",
  "🐎",
  "📖",
  "😨",
  "✨",
  "🦅",
  "🕊️",
  "👑",
];

const HOURS_PER_LEVEL = 100;
const LEVELS_PER_BATCH = 20;
const HOURS_PER_BATCH = HOURS_PER_LEVEL * LEVELS_PER_BATCH;

// Estimated days to complete each level (based on ~8h/day study)
const DAYS_ESTIMATE = [
  "~12 days",
  "~12 days",
  "~12 days",
  "~12 days",
  "~12 days",
  "~11 days",
  "~11 days",
  "~11 days",
  "~11 days",
  "~11 days",
  "~11 days",
  "~11 days",
  "~11 days",
  "~11 days",
  "~11 days",
  "~11 days",
  "~11 days",
  "~11 days",
  "~11 days",
  "~11 days",
];

export default function Levels() {
  const sessions = useMemo(() => getSessions(), []);
  const completedBatches = useMemo(() => getLevelBatches(), []);

  const totalStudyHours = useMemo(() => {
    return sessions
      .filter((s) => s.category === "study")
      .reduce((sum, s) => sum + s.durationSeconds / 3600, 0);
  }, [sessions]);

  const currentBatch = Math.floor(totalStudyHours / HOURS_PER_BATCH) + 1;
  const hoursInCurrentBatch = totalStudyHours % HOURS_PER_BATCH;
  const currentLevelIndex = Math.min(
    Math.floor(hoursInCurrentBatch / HOURS_PER_LEVEL),
    LEVELS_PER_BATCH - 1,
  );
  const hoursInCurrentLevel = hoursInCurrentBatch % HOURS_PER_LEVEL;
  const levelProgress = (hoursInCurrentLevel / HOURS_PER_LEVEL) * 100;

  const currentLevelName = LEVEL_NAMES[currentLevelIndex];
  const currentLevelNumber = currentLevelIndex + 1;

  return (
    <div className="space-y-6">
      {/* Quote */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-700 via-zinc-700 to-stone-600 p-6 text-white shadow-lg">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,white_0%,transparent_60%)]" />
        <p className="relative text-lg md:text-2xl font-bold font-display tracking-tight leading-tight">
          🔥 YOU DON'T NEED TALENT WHEN YOU HAVE OBSESSION
        </p>
        <p className="relative mt-1 text-white/70 text-sm">
          100 hours per level. 20 levels per batch. ⚡
        </p>
      </div>

      {/* Current Level Hero */}
      <Card className="border-0 shadow-card bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="text-6xl">{LEVEL_EMOJIS[currentLevelIndex]}</div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full">
                  BATCH {currentBatch}
                </span>
                <span className="text-xs text-muted-foreground">
                  Level {currentLevelNumber}/20
                </span>
              </div>
              <h2 className="text-2xl font-bold font-display text-foreground">
                {currentLevelName}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {hoursInCurrentLevel.toFixed(1)}h / {HOURS_PER_LEVEL}h in this
                level
              </p>
              <div className="mt-3">
                <Progress value={levelProgress} className="h-4 rounded-full" />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>0h</span>
                  <span className="font-medium text-amber-600">
                    {levelProgress.toFixed(1)}% complete
                  </span>
                  <span>100h</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-foreground">
                {totalStudyHours.toFixed(1)}h
              </p>
              <p className="text-xs text-muted-foreground">total study hours</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Level Grid — Current Batch */}
      <div>
        <h2 className="text-lg font-bold font-display mb-4">
          ⚡ Batch {currentBatch} — Level Map
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {LEVEL_NAMES.map((name, idx) => {
            const levelStartHours = idx * HOURS_PER_LEVEL;
            const isCompleted =
              hoursInCurrentBatch >= (idx + 1) * HOURS_PER_LEVEL;
            const isCurrent = idx === currentLevelIndex;
            const isLocked = hoursInCurrentBatch < levelStartHours;

            return (
              <Card
                key={name}
                className={`border-2 shadow-card transition-all duration-200 ${
                  isCompleted
                    ? "border-amber-400 bg-gradient-to-br from-amber-50 to-yellow-50"
                    : isCurrent
                      ? "border-orange-400 bg-gradient-to-br from-orange-50 to-amber-50 ring-2 ring-orange-300 scale-105"
                      : "border-border bg-card opacity-60"
                }`}
              >
                <CardContent className="p-3 text-center">
                  <div className="text-2xl mb-1">{LEVEL_EMOJIS[idx]}</div>
                  <div
                    className={`text-xs font-bold mb-1 ${
                      isCompleted
                        ? "text-amber-600"
                        : isCurrent
                          ? "text-orange-600"
                          : "text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? "✅" : isCurrent ? "▶" : "🔒"} LVL {idx + 1}
                  </div>
                  <p
                    className={`text-xs font-bold font-display leading-tight ${
                      isLocked ? "text-muted-foreground" : "text-foreground"
                    }`}
                  >
                    {name}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {idx * HOURS_PER_LEVEL}-{(idx + 1) * HOURS_PER_LEVEL}h
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {DAYS_ESTIMATE[idx]}
                  </p>

                  {isCurrent && (
                    <div className="mt-2">
                      <div className="h-1.5 bg-orange-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-500 rounded-full"
                          style={{
                            width: `${(hoursInCurrentLevel / HOURS_PER_LEVEL) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Batch History */}
      {completedBatches.length > 0 && (
        <div>
          <h2 className="text-lg font-bold font-display mb-4">
            🏆 Completed Batches
          </h2>
          <div className="space-y-2">
            {completedBatches.map((batch) => (
              <Card key={batch.batchNumber} className="border-0 shadow-card">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">🎖️</div>
                    <div>
                      <p className="font-bold font-display">
                        Batch {batch.batchNumber} Complete
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Completed on{" "}
                        {new Date(batch.completedAt).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          },
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">
                      {batch.totalHours.toFixed(0)}h
                    </p>
                    <p className="text-xs text-muted-foreground">total hours</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Level System Info */}
      <Card className="border-0 shadow-card bg-gradient-to-br from-slate-50 to-zinc-50">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-base">
            📖 Level System Guide
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            ⚡ <strong>100 hours</strong> = 1 level up
          </p>
          <p>
            🏆 <strong>20 levels</strong> = 1 batch completed (2000 total hours)
          </p>
          <p>
            🔁 After completing a batch, levels reset to 1 but your history is
            saved
          </p>
          <p>📊 All-time hours are tracked across all batches</p>
          <p>
            ⏱️ Only <strong>study sessions</strong> count toward level
            progression
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
