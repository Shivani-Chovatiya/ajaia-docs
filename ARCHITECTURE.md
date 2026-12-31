# Architecture note
React (Vite, Tailwind, TipTap) client; Express API; MongoDB through Mongoose. Express serves the built client, so there is one deployment.

**Prioritized:** reliable editing and saving, server-enforced access, sanitized HTML.
**Tradeoffs:** HTML stored as a string; mocked users; last write wins.
**Next:** real login, version checks, view-only role, revoke and delete, `.docx` import.
