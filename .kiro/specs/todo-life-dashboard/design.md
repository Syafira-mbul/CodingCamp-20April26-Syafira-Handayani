# Design Document

## Overview

The To-Do List Life Dashboard is a single-page, client-side web application with no build step or backend. It is composed of four independent widgets rendered in a responsive CSS grid. All state lives in `localStorage`; all logic lives in one JavaScript file (`js/app.js`); all styles live in one CSS file (`css/style.css`).

---

## File Structure

```
/
├── index.html        # Markup for all four widgets
├── css/
│   └── style.css     # All visual styles
└── js/
    └── app.js        # All runtime logic
```

---

## High-Level Architecture

```
index.html
  └── loads css/style.css
  └── loads js/app.js
        ├── Storage module   (loadJSON / saveJSON wrappers around localStorage)
        ├── Greeting module  (reads Date, updates DOM every 60 s via setInterval)
        ├── Timer module     (countdown state machine, setInterval tick)
        ├── Tasks module     (CRUD + render, persists to dashboard_tasks)
        └── Links module     (CRUD + render, persists to dashboard_links)
```

Each module is a self-contained block inside `app.js`. Modules share only the two storage helpers and a `uid()` generator.

---

## Component Design

### 1. Storage Helpers

```js
loadJSON(key)  → Array   // parse localStorage[key]; return [] on error/missing
saveJSON(key, data)      // JSON.stringify and write; silently ignore errors
uid()          → string  // Date.now().toString(36) + random suffix
```

Satisfies **Requirement 5** (dedicated keys, graceful fallback to empty array).

---

### 2. Greeting Component

**DOM elements:** `#greeting`, `#time`, `#date`

**Logic:**
- Called once on load, then on a 60-second `setInterval`.
- Reads `new Date()` to derive hours, formatted time (`HH:MM`), and locale date string.
- Maps hour ranges to greeting strings:

| Hour range  | Message          |
|-------------|------------------|
| 05:00–11:59 | "Good morning"   |
| 12:00–17:59 | "Good afternoon" |
| 18:00–21:59 | "Good evening"   |
| 22:00–04:59 | "Good night"     |

Satisfies **Requirement 1**.

---

### 3. Focus Timer

**DOM elements:** `#timer-display`, `#timer-done`, `#timer-start`, `#timer-stop`, `#timer-reset`

**State:**
```js
let timerRemaining = 1500   // seconds (25 × 60)
let timerInterval  = null   // setInterval handle or null
```

**State transitions:**

```
IDLE ──[Start]──► RUNNING ──[Stop]──► PAUSED
                     │                   │
                  [00:00]             [Start]──► RUNNING
                     │
                  DONE ──[Reset]──► IDLE
                     │
               [Reset (any state)]──► IDLE
```

**Behaviour:**
- `Start`: creates `setInterval(tick, 1000)`, disables Start button.
- `tick`: decrements `timerRemaining`, updates display; at 0 clears interval, shows `#timer-done`, re-enables Start.
- `Stop`: clears interval, re-enables Start (retains remaining time).
- `Reset`: clears interval, sets `timerRemaining = 1500`, hides `#timer-done`, re-enables Start.

Satisfies **Requirement 2**.

---

### 4. Task Manager

**DOM elements:** `#task-form`, `#task-input`, `#task-error`, `#task-list`

**Data shape:**
```js
{ id: string, text: string, completed: boolean }
```

**Operations:**

| Action   | Trigger                  | Behaviour                                                  |
|----------|--------------------------|------------------------------------------------------------|
| Add      | form `submit`            | Validate non-empty → push to array → save → re-render     |
| Complete | click ✓ / ↩ button       | Toggle `completed` → save → re-render                     |
| Edit     | click ✎ button           | Replace label with `<input>` pre-filled; save on ✔ / Enter |
| Delete   | click ✕ button           | Filter out by id → save → re-render                       |

**Validation:** empty text shows `#task-error`; inline edit error shown next to the input field.

**Render strategy:** `renderTasks()` clears `#task-list` and rebuilds all `<li>` elements from the in-memory array on every mutation.

Satisfies **Requirement 3**.

---

### 5. Quick Links

**DOM elements:** `#link-form`, `#link-label`, `#link-url`, `#link-error`, `#link-list`

**Data shape:**
```js
{ id: string, label: string, url: string }
```

**Operations:**

| Action | Trigger       | Behaviour                                                        |
|--------|---------------|------------------------------------------------------------------|
| Add    | form `submit` | Validate label + URL (non-empty, `http(s)://` prefix) → push → save → re-render |
| Open   | click link    | `target="_blank" rel="noopener noreferrer"`                      |
| Delete | click ✕       | Filter out by id → save → re-render                             |

**URL validation:** regex `/^https?:\/\//i` — rejects anything else with an inline error message.

**Render strategy:** `renderLinks()` clears `#link-list` and rebuilds chip elements from the in-memory array.

Satisfies **Requirement 4**.

---

## Layout

The dashboard uses a CSS Grid with `auto-fit` columns (minimum 300 px). The Greeting widget spans the full row (`grid-column: 1 / -1`). On narrow viewports the grid collapses to a single column.

```
┌─────────────────────────────────────┐
│           Greeting (full width)     │
├──────────────────┬──────────────────┤
│   Focus Timer    │   Quick Links    │
├──────────────────┴──────────────────┤
│            Task Manager             │
└─────────────────────────────────────┘
```

---

## Data Persistence

| localStorage key  | Value                    |
|-------------------|--------------------------|
| `dashboard_tasks` | JSON array of Task objects |
| `dashboard_links` | JSON array of Link objects |

Both keys are read on page load. If `JSON.parse` throws or the result is not an array, the module initialises with `[]` and continues normally.

Satisfies **Requirement 5**.

---

## Correctness Properties

The following properties define the formal correctness of the application and serve as the basis for property-based testing.

### P1 — Greeting coverage
For every integer hour `h` in `[0, 23]`, `getGreeting(h)` returns exactly one of the four greeting strings and never returns `undefined`.

### P2 — Timer monotonicity
Starting from any `remaining > 0`, each tick strictly decreases `remaining` by exactly 1. The timer never goes below 0.

### P3 — Timer termination
Starting from `remaining = N` (N > 0), after exactly N ticks the timer reaches 0 and stops (no further ticks occur).

### P4 — Task identity preservation
After any sequence of add / edit / complete / delete operations, every task in the list has a unique `id`, a non-empty `text`, and a boolean `completed`.

### P5 — Task persistence round-trip
`loadJSON('dashboard_tasks')` after `saveJSON('dashboard_tasks', tasks)` returns an array deeply equal to `tasks`.

### P6 — Link URL invariant
Every Link stored in `dashboard_links` has a `url` that matches `/^https?:\/\//i`. No link with an invalid URL can be added.

### P7 — Storage fault tolerance
If `localStorage.getItem` returns `null` or a non-JSON string, `loadJSON` returns `[]` without throwing.
