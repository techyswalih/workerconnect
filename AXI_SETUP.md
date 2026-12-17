# Axi AI assistant setup

Axi is connected to Google's Gemini model through a Firebase callable Cloud Function. The Gemini key is stored as a Firebase Secret and is never placed in browser code.

## One-time setup

1. Make sure billing and Firebase Cloud Functions are enabled for project `workerconnect-6aa79`.
2. From the project root (the folder containing `firebase.json`), install the function dependencies:

   ```bash
   cd functions
   npm install
   cd ..
   ```

3. Create a Gemini API key in Google AI Studio and store it as a Firebase Secret:

   ```bash
   firebase functions:secrets:set GEMINI_API_KEY
   ```

   Paste the key only into the secure terminal prompt. Do not put it in `.env`, React code, Git, or a public file.

4. Deploy the callable function:

   ```bash
   firebase deploy --only functions:axiChat
   ```

5. Build and deploy the website:

   ```bash
   npm install
   npm run build
   firebase deploy --only hosting
   ```

Axi requires an internet connection and a deployed Cloud Function. If the function is not deployed or the secret is missing, the chat will show a setup/unavailable message rather than pretending to answer.

## Important

- Review Firebase billing, quotas, abuse protection/App Check and rate limits before public launch. The callable function is currently designed to work for signed-out visitors too, because the chat is available across the site.
- Gemini usage may incur charges. Set API quotas and budget alerts.
- Axi is a general-purpose assistant, but it can make mistakes and should not be treated as a professional medical, legal or financial authority.
