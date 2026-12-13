# AXI wake word and worker camera check update

## AXI
- The existing SpeechRecognition wake-word listener remains in place.
- AXI's wake popup now appears at the bottom center and uses the project's round logo.
- Wake listening is enabled for signed-in and signed-out visitors; microphone permission is required.
- Existing command routing handles page navigation and trade search.

## Worker camera check limitation
- The worker dashboard now requires a camera face-presence check before showing the start-code form.
- The current implementation uses the browser's experimental `FaceDetector` API. Browser support varies; it may require an updated Chromium browser and HTTPS.
- This is **not identity matching** and does not store a face template. It only detects whether a face is visible.
- Do not treat this as a security-grade identity verification system. A secure same-person match requires a vetted biometric verification provider or a carefully designed server-side service, explicit informed consent, data-retention/deletion controls, and backend enforcement. Do not store biometric templates in ordinary Firestore profile documents.
