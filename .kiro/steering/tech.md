# Tech Stack

## Core Technologies

- **HTML5** — single `index.html` entry point
- **CSS3** — one stylesheet at `css/style.css`
- **Vanilla JavaScript (ES6+)** — one script at `js/app.js`

No frameworks, no libraries, no build tools, no package managers, no transpilers.

## Browser APIs Used

- `localStorage` — all data persistence
- `setInterval` / `clearInterval` — timer countdown
- `Date` — greeting logic and time/date display

## Browser Compatibility

Must work in the latest stable versions of Chrome, Firefox, Edge, and Safari.

## Commands

No build step required. Open `index.html` directly in a browser:

```bash
# Quick local server (optional, for extension testing)
npx serve .
# or
python -m http.server 8080
```

## Browser Extension Packaging

Only client-side APIs available in the extension context may be used. No Node.js or server-side APIs.
