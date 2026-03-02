import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useCallback, useMemo, useState } from "react";
import type { Habit, HabitStatus } from "../types";
import {
  getHabitEntries,
  getHabits,
  saveHabitEntries,
  saveHabits,
} from "../utils/storage";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function statusSymbol(status: HabitStatus): string {
  if (status === "complete") return "✓";
  if (status === "not_done") return "✗";
  if (status === "half") return "—";
  return "";
}

function nextStatus(current: HabitStatus): HabitStatus {
  if (current === null) return "complete";
  if (current === "complete") return "not_done";
  if (current === "not_done") return "half";
  return null;
}

function statusClass(status: HabitStatus): string {
  if (status === "complete") return "habit-cell-complete";
  if (status === "not_done") return "habit-cell-not-done";
  if (status === "half") return "habit-cell-half";
  return "bg-muted/30 text-muted-foreground/50 hover:bg-muted/60";
}

export default function Habits() {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [habits, setHabits] = useState<Habit[]>(() => getHabits());
  const [newHabitName, setNewHabitName] = useState("");
  const [entries, setEntries] = useState<ReturnType<typeof getHabitEntries>>(
    () =>
      getHabitEntries(
        `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`,
      ),
  );

  const yearMonthKey = useMemo(
    () => `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`,
    [viewYear, viewMonth],
  );

  const totalDays = useMemo(
    () => daysInMonth(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  // Load entries when month/year changes
  const changeMonth = useCallback(
    (delta: number) => {
      setViewMonth((prev) => {
        let newMonth = prev + delta;
        let newYear = viewYear;
        if (newMonth < 0) {
          newMonth = 11;
          newYear -= 1;
        }
        if (newMonth > 11) {
          newMonth = 0;
          newYear += 1;
        }
        setViewYear(newYear);
        const key = `${newYear}-${String(newMonth + 1).padStart(2, "0")}`;
        setEntries(getHabitEntries(key));
        return newMonth;
      });
    },
    [viewYear],
  );

  const addHabit = useCallback(() => {
    const name = newHabitName.trim();
    if (!name) return;
    const habit: Habit = {
      id: `h_${Date.now()}`,
      name,
      createdAt: new Date().toISOString(),
    };
    const updated = [...habits, habit];
    setHabits(updated);
    saveHabits(updated);
    setNewHabitName("");
  }, [newHabitName, habits]);

  const deleteHabit = useCallback(
    (id: string) => {
      const updated = habits.filter((h) => h.id !== id);
      setHabits(updated);
      saveHabits(updated);
    },
    [habits],
  );

  const toggleCell = useCallback(
    (habitId: string, day: number) => {
      setEntries((prev) => {
        const habitRow = prev[habitId] ?? {};
        const currentStatus = habitRow[day] ?? null;
        const next = nextStatus(currentStatus);
        const updated = {
          ...prev,
          [habitId]: { ...habitRow, [day]: next },
        };
        saveHabitEntries(yearMonthKey, updated);
        return updated;
      });
    },
    [yearMonthKey],
  );

  const days = Array.from({ length: totalDays }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      {/* Quote */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 p-6 text-white shadow-lg">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,white_0%,transparent_60%)]" />
        <p className="relative text-lg md:text-2xl font-bold font-display tracking-tight leading-tight">
          🔄 EITHER YOU CHANGE OR EVERYTHING WILL REPEAT
        </p>
        <p className="relative mt-1 text-white/70 text-sm">
          Build habits that build you 🌱
        </p>
      </div>

      {/* Add Habit */}
      <Card className="border-0 shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="font-display text-base">
            ➕ Add New Habit
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              placeholder="e.g. Morning pages, No phone before 9am..."
              className="flex-1"
              onKeyDown={(e) => e.key === "Enter" && addHabit()}
            />
            <Button onClick={addHabit} disabled={!newHabitName.trim()}>
              Add Habit
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            💡 Tip: ✓ = Complete &nbsp;|&nbsp; ✗ = Not Done &nbsp;|&nbsp; — =
            Half Done &nbsp;|&nbsp; Click to cycle
          </p>
        </CardContent>
      </Card>

      {/* Month Navigation + Grid */}
      <Card className="border-0 shadow-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="font-display text-base flex items-center gap-2">
              📅 {MONTH_NAMES[viewMonth]} {viewYear}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => changeMonth(-1)}
              >
                ← Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setViewYear(today.getFullYear());
                  setViewMonth(today.getMonth());
                  setEntries(
                    getHabitEntries(
                      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`,
                    ),
                  );
                }}
              >
                Today
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => changeMonth(1)}
              >
                Next →
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {habits.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <p className="text-4xl mb-2">🌱</p>
              <p className="text-sm">
                Add your first habit above to start tracking!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr>
                    <th className="sticky left-0 bg-card z-10 text-left py-2 px-3 min-w-[140px] border-b border-border font-medium text-muted-foreground">
                      Habit
                    </th>
                    {days.map((d) => {
                      const isToday =
                        viewYear === today.getFullYear() &&
                        viewMonth === today.getMonth() &&
                        d === today.getDate();
                      return (
                        <th
                          key={d}
                          className={`py-2 px-1 min-w-[28px] border-b border-border font-medium text-center ${
                            isToday
                              ? "text-primary font-bold"
                              : "text-muted-foreground"
                          }`}
                        >
                          {d}
                        </th>
                      );
                    })}
                    <th className="py-2 px-3 border-b border-border font-medium text-muted-foreground text-center min-w-[50px]">
                      %
                    </th>
                    <th className="py-2 px-2 border-b border-border" />
                  </tr>
                </thead>
                <tbody>
                  {habits.map((habit) => {
                    const row = entries[habit.id] ?? {};
                    const completeDays = Object.values(row).filter(
                      (v) => v === "complete",
                    ).length;
                    const completionPct = Math.round(
                      (completeDays / totalDays) * 100,
                    );

                    return (
                      <tr
                        key={habit.id}
                        className="hover:bg-muted/20 transition-colors"
                      >
                        <td className="sticky left-0 bg-card z-10 py-1.5 px-3 border-b border-border/40 font-medium truncate max-w-[140px]">
                          {habit.name}
                        </td>
                        {days.map((d) => {
                          const status = row[d] ?? null;
                          return (
                            <td
                              key={d}
                              className="py-1.5 px-0.5 border-b border-border/40 text-center"
                            >
                              <button
                                type="button"
                                onClick={() => toggleCell(habit.id, d)}
                                className={`w-7 h-7 rounded text-xs font-bold transition-all hover:scale-110 active:scale-95 ${statusClass(status)}`}
                                title={`Day ${d}: ${status ?? "empty"}`}
                                aria-label={`Habit ${habit.name} day ${d}`}
                              >
                                {statusSymbol(status)}
                              </button>
                            </td>
                          );
                        })}
                        <td className="py-1.5 px-3 border-b border-border/40 text-center">
                          <span
                            className={`font-bold text-xs ${
                              completionPct >= 80
                                ? "text-green-600"
                                : completionPct >= 50
                                  ? "text-yellow-600"
                                  : "text-muted-foreground"
                            }`}
                          >
                            {completionPct}%
                          </span>
                        </td>
                        <td className="py-1.5 px-2 border-b border-border/40">
                          <button
                            type="button"
                            onClick={() => deleteHabit(habit.id)}
                            className="text-muted-foreground hover:text-destructive transition-colors text-xs"
                            aria-label={`Delete habit ${habit.name}`}
                          >
                            🗑️
                          </button>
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

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded habit-cell-complete flex items-center justify-center text-xs font-bold">
            ✓
          </span>
          <span className="text-muted-foreground">Complete</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded habit-cell-not-done flex items-center justify-center text-xs font-bold">
            ✗
          </span>
          <span className="text-muted-foreground">Not Done</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded habit-cell-half flex items-center justify-center text-xs font-bold">
            —
          </span>
          <span className="text-muted-foreground">Half Done</span>
        </div>
      </div>
    </div>
  );
}
