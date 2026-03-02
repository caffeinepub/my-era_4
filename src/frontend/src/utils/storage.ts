import type {
  Category,
  Habit,
  HabitEntries,
  LevelBatch,
  Session,
  ThemeName,
  TimerState,
  VisionItem,
} from "../types";

// ─── Keys ────────────────────────────────────────────────────────────────────
const KEYS = {
  sessions: "myera_sessions",
  timer: (cat: Category) => `myera_timer_${cat}`,
  habitsList: "myera_habits_list",
  habitEntries: (ym: string) => `myera_habits_${ym}`,
  dailyGoal: "myera_daily_goal",
  visionBoard: "myera_vision_board",
  theme: "myera_theme",
  levelBatches: "myera_level_batches",
} as const;

// ─── Generic helpers ──────────────────────────────────────────────────────────
function get<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function set<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full — ignore
  }
}

// ─── Sessions ─────────────────────────────────────────────────────────────────
export function getSessions(): Session[] {
  return get<Session[]>(KEYS.sessions, []);
}

export function addSession(session: Session): void {
  const sessions = getSessions();
  sessions.push(session);
  set(KEYS.sessions, sessions);
}

export function clearAllSessions(): void {
  set(KEYS.sessions, []);
}

// ─── Timers ───────────────────────────────────────────────────────────────────
const DEFAULT_TIMER: TimerState = {
  startTimestamp: 0,
  accumulated: 0,
  isRunning: false,
};

export function getTimer(cat: Category): TimerState {
  return get<TimerState>(KEYS.timer(cat), DEFAULT_TIMER);
}

export function setTimer(cat: Category, state: TimerState): void {
  set(KEYS.timer(cat), state);
}

export function getElapsedSeconds(state: TimerState): number {
  if (!state.isRunning) return state.accumulated;
  return (
    state.accumulated + Math.floor((Date.now() - state.startTimestamp) / 1000)
  );
}

// ─── Habits ───────────────────────────────────────────────────────────────────
export function getHabits(): Habit[] {
  return get<Habit[]>(KEYS.habitsList, []);
}

export function saveHabits(habits: Habit[]): void {
  set(KEYS.habitsList, habits);
}

export function getHabitEntries(yearMonth: string): HabitEntries {
  return get<HabitEntries>(KEYS.habitEntries(yearMonth), {});
}

export function saveHabitEntries(
  yearMonth: string,
  entries: HabitEntries,
): void {
  set(KEYS.habitEntries(yearMonth), entries);
}

// ─── Daily Goal ───────────────────────────────────────────────────────────────
export function getDailyGoal(): number {
  return get<number>(KEYS.dailyGoal, 8);
}

export function setDailyGoal(hours: number): void {
  set(KEYS.dailyGoal, hours);
}

// ─── Vision Board ─────────────────────────────────────────────────────────────
export function getVisionBoard(): VisionItem[] {
  return get<VisionItem[]>(KEYS.visionBoard, []);
}

export function saveVisionBoard(items: VisionItem[]): void {
  set(KEYS.visionBoard, items);
}

// ─── Theme ────────────────────────────────────────────────────────────────────
export function getTheme(): ThemeName {
  return get<ThemeName>(KEYS.theme, "light");
}

export function saveTheme(theme: ThemeName): void {
  set(KEYS.theme, theme);
}

// ─── Level Batches ────────────────────────────────────────────────────────────
export function getLevelBatches(): LevelBatch[] {
  return get<LevelBatch[]>(KEYS.levelBatches, []);
}

export function saveLevelBatches(batches: LevelBatch[]): void {
  set(KEYS.levelBatches, batches);
}

// ─── Computed helpers ─────────────────────────────────────────────────────────
export function getTotalHoursByCategory(
  sessions: Session[],
): Record<Category, number> {
  const totals: Record<Category, number> = {
    study: 0,
    workout: 0,
    skincare: 0,
  };
  for (const s of sessions) {
    totals[s.category] += s.durationSeconds / 3600;
  }
  return totals;
}

export function getTodayHours(sessions: Session[], category: Category): number {
  const today = new Date().toDateString();
  return sessions
    .filter(
      (s) =>
        s.category === category &&
        new Date(s.startTime).toDateString() === today,
    )
    .reduce((sum, s) => sum + s.durationSeconds / 3600, 0);
}

export function getStudyHoursForDate(
  sessions: Session[],
  dateStr: string,
): number {
  return sessions
    .filter(
      (s) =>
        s.category === "study" &&
        new Date(s.startTime).toDateString() ===
          new Date(dateStr).toDateString(),
    )
    .reduce((sum, s) => sum + s.durationSeconds / 3600, 0);
}

export function getStudyHoursInRange(
  sessions: Session[],
  start: Date,
  end: Date,
): number {
  return sessions
    .filter((s) => {
      if (s.category !== "study") return false;
      const d = new Date(s.startTime);
      return d >= start && d <= end;
    })
    .reduce((sum, s) => sum + s.durationSeconds / 3600, 0);
}

export function clearAllData(): void {
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k?.startsWith("myera_")) keysToRemove.push(k);
  }
  for (const k of keysToRemove) localStorage.removeItem(k);
}
