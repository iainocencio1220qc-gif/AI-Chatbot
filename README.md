# AI Chatbot (Ivan Inocencio)

A minimal AI chatbot that answers about **Ivan Inocencio** using his profile as the knowledge base. Built with Next.js, OpenAI, and optional Cloudflare Worker.

## Features

- **Conversational chat** with streaming responses
- **Knowledge base**: Ivan’s profile is loaded so the bot can answer questions about him
- **No backend DB** – edge/serverless only
- **Optional**: Cloudflare Worker as API proxy so the API key stays server-side

## Quick start (local)

1. **Install and run**

   ```bash
   npm install
   cp .env.example .env
   # Edit .env and set OPENAI_API_KEY=sk-...
   npm run dev
   ```

2. Open [http://localhost:3000](http://localhost:3000) and chat. Try: “Who is Ivan?” or “What does Ivan like to do?”

## Environment

| Variable | Where | Description |
|----------|--------|-------------|
| `OPENAI_API_KEY` | Server / Worker | **Required.** Your OpenAI API key (never in the frontend). |
| `OPENAI_MODEL` | Optional | Model name, e.g. `gpt-4o-mini` or `gpt-4o`. Default: `gpt-4o-mini`. |
| `NEXT_PUBLIC_CHAT_API_URL` | Frontend | If set, the app calls this URL instead of `/api/chat` (e.g. your Worker URL in production). |

## How the knowledge base works

- **Default**: The app reads `Ivan_Inocencio_Personal_Profile.md` and sends it in the **system message** for every request. The model uses this to answer about Ivan. No extra setup.
- **Optional RAG (Vector Store)**: Run `npm run setup-knowledge` once (with `OPENAI_API_KEY` set). That creates an OpenAI Vector Store and Assistant from the profile. You can use the returned `OPENAI_ASSISTANT_ID` in a future Assistants API integration if you want full RAG.

## Deploy

### Frontend (Cloudflare Pages)

1. Connect the repo to Cloudflare Pages and set build command: `npm run build`, output directory: `.next`.
2. Set env var `OPENAI_API_KEY` in the dashboard.
3. The `/api/chat` route runs on Pages so the app works without a separate Worker.

### Optional: Standalone Worker (API proxy)

If you want the frontend on one URL and the API on a Worker:

1. Embed the latest profile into the worker (run from project root):

   ```bash
   node scripts/embed-profile.mjs
   ```

2. Deploy the worker:

   ```bash
   cd worker
   npx wrangler secret put OPENAI_API_KEY
   npx wrangler deploy
   ```

3. Set the frontend env (e.g. in Cloudflare Pages) so it uses the Worker:

   ```bash
   NEXT_PUBLIC_CHAT_API_URL=https://ai-chatbot-proxy.<your-subdomain>.workers.dev/chat
   ```

## Project layout

- `src/app/` – Next.js App Router (page, layout, API route)
- `src/components/Chat.tsx` – Chat UI and streaming
- `src/app/api/chat/route.ts` – Proxy to OpenAI (reads profile from `Ivan_Inocencio_Personal_Profile.md`)
- `worker/` – Cloudflare Worker that proxies to OpenAI with the profile embedded
- `scripts/embed-profile.mjs` – Inlines the profile into the Worker
- `scripts/setup-knowledge.mjs` – Optional: create Vector Store + Assistant

## Updating the profile

Edit `Ivan_Inocencio_Personal_Profile.md`. The Next.js API route uses it on each request. If you use the Worker, run `node scripts/embed-profile.mjs` and redeploy the worker.
