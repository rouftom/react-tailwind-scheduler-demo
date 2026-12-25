# Demo - @rouftomb/scheduler

Playground for the Tailwind scheduler (Tailwind v4 + React 19) under Vite.

Live demo: <https://rouftom.github.io/react-tailwind-scheduler-demo/>

## Setup

Requires Node.js `^20.19.0 || >=22.12.0`.

```bash
npm install
npm run dev        # http://localhost:3002/
npm run build      # production build into dist/
npm run preview    # preview the production build
```

## Deployment

The demo is published to GitHub Pages from the `gh-pages` branch:

```bash
npm run deploy
```

The page opens in English and lets you change the locale (`fr-FR`, `en`, `de`,
`es`, `ja`, `ar` including RTL), the week start, the theme color and the dark
mode, and toggles the framer-motion animations.

It shows the five scheduler views (day, week, month, agenda, timeline), task
creation, edition, duplication and deletion, and the detail panel with the
stacked attendee avatars. The current day is highlighted in the header and a red
line marks the current time in its column, as in Google Calendar.

The demo events are defined in `src/events.js`, anchored on the current day so
the events and the time marker are always visible.

## Styling contract

The demo imports the published packages and scans their `dist/` for the Tailwind
classes:

```css
@source '../node_modules/@rouftomb/scheduler/dist';
```

Without that line, none of the component classes reach the generated CSS. The
`--rt-*` tokens are applied at runtime by `src/theme.js` (`tokensToCssText`), to
show how to switch themes without a rebuild.

## Dependencies

The demo consumes the published `@rouftomb/scheduler` and `@rouftomb/core`
packages (see `package.json`), so updating a library only requires bumping its
version.
