# Construction Site Project

A responsive React + Vite project showcase for a robotic construction-site assistant.

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Notes
- The arm controls are an on-screen simulation only.
- No physical hardware connection is claimed or configured.
- Edit text, styles and project sections in `src/App.jsx` and `src/style.css`.
- The robotic-arm hero illustration is an inline SVG, so no external image asset is required.

## Added in this version
- Customer / Worker "Hub" section (bookings, chat) shared across browser tabs via localStorage.
- Pop-up notifications (+ sound, + native notification when the tab is hidden) for messages and booking updates.
- Celebration overlay when a worker goes online.
- Two mini games (Brick Dash, Nail Tap) shown to the customer only between booking and work finished.
- Obsidian black theme, 3D buttons, tilt cards, 3D cubes.
