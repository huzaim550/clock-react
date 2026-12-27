# Meridian — Digital Clock

A polished, live digital clock built with React and Vite. The time is rendered on a custom SVG seven-segment display with an ambient glow, a serif date line, and a day-progress bar.

## Features

- **Live time** — ticks precisely on each second boundary and resyncs when the tab regains focus.
- **Seven-segment display** — hand-built SVG digits with animated segments and blinking colons.
- **Time zones** — choose from 16 world cities, or jump between quick-pick world clocks for New York, London, Tokyo and Sydney.
- **12H / 24H format** — switches the clock face, AM/PM indicator, world clocks and spoken label.
- **Four accent themes** — Amber, Mint, Ice and Rose.
- **Day insights** — weekday and date, ISO week number, day of the year, elapsed percentage, and a day-progress bar.
- **Fullscreen mode** — for using the clock on a spare display.
- **Remembered preferences** — format, time zone and accent are saved in `localStorage`.
- **Accessible** — semantic controls, labelled timer and progress bar, visible focus styles, and reduced-motion support.
- **Responsive** — fits comfortably from 320px phones up to large desktops.

## Run it

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually <http://localhost:5173>).

```bash
npm run build    # production build in dist/
npm run preview  # preview the production build
npm run lint     # lint with oxlint
```

## Project structure

```
src/
├─ App.jsx                     # page layout, clock state and settings
├─ App.css                     # layout, controls, world clocks, responsive styles
├─ index.css                   # tokens, accent themes and global reset
├─ components/
│  ├─ SevenSegmentDisplay.jsx  # SVG clock face
│  ├─ SevenSegmentDisplay.css  # segments, glow, colons, AM/PM indicator
│  └─ icons.jsx                # small inline SVG icons
├─ hooks/
│  └─ useNow.js                # second-aligned ticking clock hook
└─ lib/
   └─ time.js                  # time-zone formatting, date helpers, preferences
```

## Notes

- All times are calculated with the browser's `Intl.DateTimeFormat`, so daylight-saving changes are handled automatically.
- Fonts (Space Grotesk and Instrument Serif) are bundled locally through Fontsource — no network requests at runtime.
