# Implementation Tasks

## Tasks

- [ ] 1. Set up project file structure
  - [ ] 1.1 Create `index.html` with semantic sections for all four widgets (greeting, timer, tasks, quick links), linking `css/style.css` and `js/app.js`
  - [ ] 1.2 Create `css/style.css` as an empty file
  - [ ] 1.3 Create `js/app.js` as an empty file
  - References: Requirement 6, Design § File Structure

- [ ] 2. Implement Storage helpers in `js/app.js`
  - [ ] 2.1 Implement `loadJSON(key)` — reads `localStorage[key]`, parses JSON, returns array; returns `[]` on any error or missing key
  - [ ] 2.2 Implement `saveJSON(key, data)` — serialises data to JSON and writes to `localStorage`; silently ignores errors
  - [ ] 2.3 Implement `uid()` — returns a unique string using `Date.now().toString(36)` plus a random suffix
  - References: Requirement 5, Design § Storage Helpers

- [ ] 3. Implement Greeting component
  - [ ] 3.1 Implement `updateGreeting()` — reads `new Date()`, formats time as `HH:MM`, formats date as a human-readable locale string, maps hour to greeting string, and writes all three values to `#greeting`, `#time`, `#date`
  - [ ] 3.2 Call `updateGreeting()` once on page load and schedule it on a 60-second `setInterval`
  - References: Requirement 1, Design § Greeting Component

- [ ] 4. Implement Focus Timer
  - [ ] 4.1 Initialise `timerRemaining = 1500` and `timerInterval = null`; implement `renderTimer()` to format and display `MM:SS` in `#timer-display`
  - [ ] 4.2 Implement Start button handler — guard against duplicate intervals, create `setInterval(tick, 1000)`, disable Start button
  - [ ] 4.3 Implement `tick()` — decrement `timerRemaining`, call `renderTimer()`; when `timerRemaining` reaches 0 clear interval, show `#timer-done`, re-enable Start
  - [ ] 4.4 Implement Stop button handler — clear interval, set `timerInterval = null`, re-enable Start (retain remaining time)
  - [ ] 4.5 Implement Reset button handler — clear interval, restore `timerRemaining = 1500`, call `renderTimer()`, hide `#timer-done`, re-enable Start
  - References: Requirement 2, Design § Focus Timer

- [ ] 5. Implement Task Manager
  - [ ] 5.1 Load tasks from `localStorage` via `loadJSON('dashboard_tasks')` on startup; implement `saveTasks()` and `renderTasks()` (full re-render of `#task-list`)
  - [ ] 5.2 Implement add-task form submit handler — validate non-empty input, push `{ id, text, completed: false }`, save, re-render; show `#task-error` on empty input
  - [ ] 5.3 Implement complete toggle — flip `task.completed`, save, re-render; apply strikethrough style to completed tasks
  - [ ] 5.4 Implement inline edit — replace label with pre-filled `<input>`; on save validate non-empty, update `task.text`, save, re-render; show inline error on empty save; cancel on Escape
  - [ ] 5.5 Implement delete — filter task out of array by `id`, save, re-render
  - References: Requirement 3, Design § Task Manager

- [ ] 6. Implement Quick Links
  - [ ] 6.1 Load links from `localStorage` via `loadJSON('dashboard_links')` on startup; implement `saveLinks()` and `renderLinks()` (full re-render of `#link-list`)
  - [ ] 6.2 Implement add-link form submit handler — validate non-empty label and URL, validate URL matches `/^https?:\/\//i`, push `{ id, label, url }`, save, re-render; show `#link-error` with appropriate message on failure
  - [ ] 6.3 Render each link as a chip with an `<a target="_blank" rel="noopener noreferrer">` anchor and a delete button
  - [ ] 6.4 Implement delete — filter link out of array by `id`, save, re-render
  - References: Requirement 4, Design § Quick Links

- [ ] 7. Style all widgets in `css/style.css`
  - [ ] 7.1 Implement responsive CSS Grid layout — `auto-fit` columns (min 300 px), greeting spans full row, single-column on narrow viewports
  - [ ] 7.2 Style Greeting widget — large time display, readable date and greeting text
  - [ ] 7.3 Style Focus Timer widget — large `MM:SS` display with tabular numerals, centred controls, session-complete indicator
  - [ ] 7.4 Style Task Manager — task list items with complete/edit/delete controls, strikethrough for completed tasks, inline edit input, error message style
  - [x] 7.5 Style Quick Links — pill/chip layout for link buttons, delete affordance per chip, error message style
  - [ ] 7.6 Apply consistent base styles — colour palette, typography, button hover/disabled states, form input focus ring
  - References: Requirement 6 NFR-3, Design § Layout
