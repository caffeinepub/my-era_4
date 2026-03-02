# MY ERA

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- 8-page self-improvement web app called "MY ERA"
- Page 1: Dashboard with overall stats (total study/workout/skincare hours), recent session logs for all three, motivational quote
- Page 2: Three persistent background timers (Study, Workout, Skincare) using localStorage so they survive tab switching; session history with date/time; auto-log on stop; motivational quote
- Page 3: Habit Tracker - user adds custom habits, monthly grid (31 days x habits), three states per cell (tick ✓, cross ✗, dash —), previous days lock after passing, permanent save; motivational quote
- Page 4: Analysis - charts/visual indicators for study hours by date, habit completion rates, workout/skincare trends, progress toward best-self metrics; motivational quote
- Page 5: Achievements - daily study goal target setting; 3D sparkling trophy system (Silver 6h, Gold 8h, Diamond 10h, Platinum 14h); badge system (GOATED, PEAK PERFORMER, DISCIPLINED FREAK, OVERACHIEVER, ACADEMIC BEAST, FIGURE, CONSISTENT MF, FOCUSED, OUTWORKED EVERYONE); display earned trophies/badges; motivational quote
- Page 6: Levels - 20 levels per batch (each level = 100 hours), motivating title per level, estimated days to complete shown, batch history tracked when 20 levels complete; motivational quote
- Page 7: Vision Board - drag/drop image upload, resizable images, layering (z-index), pin sticker overlay, add/edit text quotes, motivational quote
- Page 8: Settings - theme switcher (default white/light), app name display

### Modify
- Nothing (new project)

### Remove
- Nothing (new project)

## Implementation Plan

### Backend (Motoko)
- Store session logs: category (study/workout/skincare), start time, end time, duration in seconds
- Store habit definitions: id, name, createdAt
- Store habit entries: habitId, date (YYYY-MM-DD), status (complete/not_done/half)
- Store timer state: category, startTime, isRunning, accumulated seconds (for persistence)
- Store daily study goal target (hours)
- Store vision board items: id, type (image/text), content, x, y, width, height, zIndex
- Store level batch history
- Compute achievements/badges from session data

### Frontend
- Navigation sidebar with icons for all 8 pages
- Page 1 (Dashboard): stat cards for total hours each category, recent session list, quote banner
- Page 2 (Timers): three timer cards with start/stop/reset, localStorage-backed elapsed time that ticks even when tab hidden (using Date.now() delta on resume), session history table
- Page 3 (Habits): add habit form, monthly calendar grid, cell click cycles through states, past days locked
- Page 4 (Analysis): bar chart for daily study hours, habit heatmap, progress rings for goals
- Page 5 (Achievements): 3D CSS/Three.js trophies (Silver/Gold/Diamond/Platinum) with sparkle animation, badge cards with large thumbnails, locked/unlocked states
- Page 6 (Levels): level card grid showing current batch (20 levels), progress bar, estimated days, batch history accordion
- Page 7 (Vision Board): canvas-like area, file upload for images, text box insertion, drag to move, corner handles to resize, pin sticker SVG overlay
- Page 8 (Settings): theme toggle (light/dark/custom), saved to localStorage
