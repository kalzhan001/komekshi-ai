# Komekshi Gemini setup

The browser app never contains the Gemini key. `/api/analyze` reads `GEMINI_API_KEY` only on the server. If the visitor does not check the consent box, the app uses its local symptom rules and sends no symptom text to Gemini.

## Deploy the AI-enabled version

GitHub Pages serves static files and cannot run `/api/analyze`. Deploy the source branch `gemini-backend` as a Vercel project:

1. Import `kalzhan001/komekshi-ai` in Vercel and select branch `gemini-backend`.
2. In the Vercel project settings, add `GEMINI_API_KEY` as a **Secret** environment variable. Use a new key; the key shared in chat should be revoked first.
3. Add `GEMINI_MODEL=gemini-3.5-flash-lite`, `APP_ORIGIN=https://<your-production-domain>`, and `VITE_ENABLE_GEMINI=true`.
4. Redeploy. The API route and Vite build are configured in `vercel.json`.

The app asks visitors before sending symptom text to Google Gemini. It requests only a possible specialist direction and a short explanation; emergency warnings and self-care steps remain local and curated.

## Local configuration

Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` there. `.env.local` is ignored by Git. Never paste a key into React code, a `VITE_` variable, or a public repository.
