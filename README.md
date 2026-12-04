# Clabstream AI Studio

Private Clabstream studio. Only the owner can open and use it (see Access control).

## Current status

- Image Studio and Cinema Studio generate through Hugging Face (`HUGGINGFACE_API_KEY`).
- Video, image-to-image/video and lip sync go through muapi.ai (`MUAPI_API_KEY`) and need provider credits.
- The app runs only as a server deployment (Vercel). There is no static or GitHub Pages build.

## Local use

1. Install dependencies with `npm install`
2. Start the app with `npm run dev`
3. Open `http://localhost:3000`

## Safety notes

- Do not commit `.env.local`
- Do not paste secrets into prompts
- Do not paste secrets into source code
- Keep provider credentials server-side only

## Access control

Every page and API route requires a username and password (HTTP Basic Auth,
see `middleware.js`). Set both in `.env.local` locally and in the Vercel
project's environment variables:

- `STUDIO_USERNAME`
- `STUDIO_PASSWORD` (use a long, random value)

Use an ASCII or UTF-8 password; changing it needs a redeploy. Every API route
also checks the same credentials (`lib/ownerAuth.js`). If either is missing, the studio returns 503 for every request instead of
running unprotected. `/api/generate` only accepts muapi endpoints listed in
`packages/studio/src/models.js`.

### Cost limits

The password stops outsiders, but set a monthly spend limit or prepaid budget
in the muapi.ai and Hugging Face dashboards as the last line of defence.
Uploads are limited to image, video and audio files up to 4.5 MB.
