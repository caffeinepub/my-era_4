export type Category = "study" | "workout" | "skincare";

export interface Session {
  id: string;
  category: Category;
  startTime: string; // ISO string
  endTime: string; // ISO string
  durationSeconds: number;
}

export interface TimerState {
  startTimestamp: number; // Date.now() when started
  accumulated: number; // seconds before this run
  isRunning: boolean;
}

export interface Habit {
  id: string;
  name: string;
  createdAt: string;
}

export type HabitStatus = "complete" | "not_done" | "half" | null;

export interface HabitEntries {
  [habitId: string]: {
    [day: number]: HabitStatus;
  };
}

export interface VisionItem {
  id: string;
  type: "image" | "text";
  content: string; // base64 data URL for images, text for quotes
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  fontSize?: number;
  color?: string;
}

export interface LevelBatch {
  batchNumber: number;
  completedAt: string;
  totalHours: number;
}

export type ThemeName = "light" | "dark" | "purple" | "ocean";
