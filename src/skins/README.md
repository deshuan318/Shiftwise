# Skins: where full theme redesigns live

A **theme** (in `THEMES`, `src/App.jsx`) is only colors and a few tokens.
A **skin** is a full redesign: its own layouts and components for the areas it changes.

A theme opts in with `skin: "verix"`. Themes without `skin` keep the original layout, untouched.

## Folder rules
- `index.js` is the registry. `getSkin(T)` returns the skin or `null`.
- One folder per skin (`verix/`). It holds everything visual for that look:
  - `tokens.js`  colors and shadows, dark and light
  - `kit.jsx`    shared pieces (Card, Line, Spark, Seg, Orb). Build new areas from these only
  - one file per area (`OverviewKpis.jsx`, ...)
  - `index.js`   exports the areas as slots
- Skin components are display only. They get numbers already formatted through a `data` prop.
  No fetching, no math, no schema words. Calculations stay in App.jsx.

## Adding an area to a skin
1. Build `verix/<Area>.jsx` from `kit.jsx` and `tokens.js`.
2. Export it in `verix/index.js`.
3. In App.jsx build the `data` object, then
   `skin?.<Area> ? <skin.<Area> T={T} data={data}/> : (original layout)`.
4. Check against the mockup on desktop and phone, dark and light.
5. Tick it below.

## A whole new look later
Copy `verix/` to a new folder (for example `studio/`), change the tokens and components,
register it in `index.js`, and set `skin: "studio"` on its themes. App.jsx does not change again.

## Status (confirmed against the mockup)
| Area            | Slot          | Status |
|-----------------|---------------|--------|
| Overview top metrics | OverviewKpis | confirmed |
| Overview lower panels (chart, top items, hours, daily) | OverviewPanels | confirmed |
| Top bar (logo, tabs, bell, weather, sign out) | topBar | confirmed |
| Verix page (orb hero, chat, question dropdown) | VerixPage | built, waiting on your check |
| Coverage tab (title, day cards, tiles, shift list, replacements) | coverage | built, waiting on your check |
| Insights tab (header, notifications, score history, results) | insights | built, waiting on your check |
| Settings (all sections) | settings | built, waiting on your check |
| Schedule Day view, Month view, shift time card | schedule | built, waiting on your check |
| Timesheet sub-tab (title, week picker, punch blocks by status, actual hours) | schedule | built, waiting on your check |
| Schedule tab (title, controls, 4 tiles, week grid, labor cost row) | schedule | rebuilt to the dark mockup, waiting on your check |
| Schedule grid   | ScheduleGrid  | not started |
| Verix page      | VerixPage     | not started |
| Dashboard charts and lower panels | -  | not started |

## Other themes
Fieldwork, Commander, Precision and Classic now use this skin with their own accent. `tokens.js` builds their tokens from the theme palette; the accent reaches CSS through `--vacc`, `--vacc-rgb`, `--vhi` (set by `skin.vars(T)`). Status colours (on target, late, open) stay green/amber on every theme.

## Layout vs colours
Settings > Appearance has two separate choices. Layout (Verix or Classic) is stored in `sw_ui`; `setSkinMode()` in `index.js` makes `getSkin()` return null for Classic, so the original layout renders with any colour theme. Colours (six themes) are stored in `sw_theme`.
