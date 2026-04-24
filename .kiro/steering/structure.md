# Project Structure

```
/
├── index.html        # Single entry point — all widgets rendered here
├── css/
│   └── style.css     # All styles (exactly one CSS file)
└── js/
    └── app.js        # All JavaScript logic (exactly one JS file)
```

## Rules

- No additional HTML, CSS, or JS files should be created
- `app.js` contains all logic: greeting, timer, task manager, quick links, and storage
- `style.css` contains all visual styles for every widget
- `index.html` links to `css/style.css` and `js/app.js` — no inline scripts or styles

## localStorage Keys

| Key                | Contents              |
|--------------------|-----------------------|
| `dashboard_tasks`  | JSON array of tasks   |
| `dashboard_links`  | JSON array of links   |

## Data Shapes

```js
// Task
{ id: string, text: string, completed: boolean }

// Link
{ id: string, label: string, url: string }
```
