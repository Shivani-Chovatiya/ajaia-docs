# Ajaia Docs (React, Vite, Tailwind, Express, MongoDB)

## Run locally (Node 20+)
1. `npm install`
2. Copy `.env.example` to `.env` and set `MONGODB_URI` (local MongoDB or Atlas).
3. Terminal 1: `npm run dev:server`
4. Terminal 2: `npm run dev:client`, then open http://localhost:5173
5. `npm test` (downloads a temporary MongoDB the first time)

## Deploy (single web service)
Build: `npm install && npm run build`. Start: `npm start`. Environment variable: `MONGODB_URI`.

## Notes
- Test users: alice, bob, carol. Auth is mocked, so do not store real data.
- Uploads: `.txt` and `.md` under 500 KB. `.docx` is not supported.
