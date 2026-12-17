# Axi Hands-Free Voice Assistant

Axi is designed to behave like a wake-word assistant, not a permanent voice button.

## Use it
1. Open WorkerConnect in Chrome or Edge over HTTPS.
2. Allow microphone access if the browser asks.
3. Say **“Hello Axi”**. A small animated circular Axi orb appears.
4. Say a command, for example:
   - “Open invoices”
   - “Open notification” / “Open notifications”
   - “Open dashboard” / “Go to dashboard”
   - “Open the workers page”
   - “Find the nearest electrician” / “Book an electrician”
5. Axi performs the page navigation or opens a nearest-first worker search, then the orb disappears and wake-word listening resumes.

Commands not recognized as direct page navigation are passed to the existing Axi chat for general questions.

## Browser and privacy limits
- The assistant attempts to start listening automatically when the website loads. The browser may require microphone permission and/or a first user interaction; a website cannot bypass browser permission controls.
- Continuous wake-word listening is supported only in browsers that provide Web Speech recognition, commonly Chrome or Edge. Recognition may rely on the browser's speech service.
- The site must be served over HTTPS (localhost is usually permitted for development).
- If microphone permission is denied, Axi shows a small permission notice instead of a voice button. Allow microphone access in browser site settings and reload.
- “Book an electrician” does not place a booking automatically. It opens nearest-first worker results; the customer selects a worker and confirms using WorkerConnect's existing booking flow.
- Location-based sorting requires the user to allow location access.
