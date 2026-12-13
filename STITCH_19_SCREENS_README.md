# WorkerConnect — 19 Google Stitch Screens

This package starts from the supplied original WorkerConnect React/Firebase project and adds all 19 exported Google Stitch HTML screens as accessible React Router pages.

## Run
1. Open the `wc` folder in VS Code.
2. Run `npm install` (if needed).
3. Run `npm run dev`.
4. Open `/stitch-screens` to see all 19 designs. Select a screen to open it.

## Routes
- `/stitch-screens` — index of all 19 exported screens
- `/stitch/<screen-slug>` — individual exported Stitch design

The original WorkerConnect routes and Firebase services are retained. The exported designs are displayed in isolated iframes so their original HTML/CSS remain visually intact. These are design screens, not yet fully wired to Firebase business actions. Existing app routes still use the original React implementations; next integration work must convert each design into native React components and connect its controls to the relevant services.
