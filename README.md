# DocChat frontend

Next.js (App Router) + Tailwind CSS. The browser only talks to its own origin: `next.config.mjs` rewrites `/api/*` to the Express backend (`BACKEND_URL`, default `http://localhost:4000`), so the session cookie is first-party and no CORS is needed.

```bash
npm install
BACKEND_URL=http://localhost:4000 npm run dev   # http://localhost:3000
npm run typecheck
npm run build
```

`BACKEND_URL` is read at build time (it is baked into the rewrite), which is why the Dockerfile takes it as a build argument.

```
app/              routes: /login, /register, /workspace
components/       AuthForm, Workspace, DocumentPanel, ChatPanel, MessageView, CitationList, ConversationList
hooks/            useDocuments (polls while files are processing)
lib/              typed API client, shared types, quote-highlighting helper
```
