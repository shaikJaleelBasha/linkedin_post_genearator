# LinkedIn Content Studio

An AI-powered LinkedIn content generation, review, and publishing workflow studio built with **Next.js 16 (App Router)**, **TypeScript**, **PostgreSQL**, **Prisma ORM**, and **OpenRouter / Ollama** AI subagents.

---

## Features

- **Content Dashboard (`/`)** — Track generated drafts, posts awaiting approval, scheduled/published counts, and recent automation activity logs.
- **Content Brief Generator (`/create`)** — Create structured content briefs with target keywords, audience, industry, tone, CTA, and reusable templates.
- **Content Editor & Approval (`/editor`)** —
  - Select any accessible model from your configured API key (with Free vs. All filtering, search, and context-length tags).
  - View the exact accessed model and latency alongside **per-prompt token consumption** (`promptTokens`, `completionTokens`, `totalTokens`, plus post & workspace totals) persisted in PostgreSQL.
  - Run AI **Rewrite**, **Shorten**, **Expand**, **Regenerate Image**, or **Custom AI Prompts** and see the post copy, quality scores, and Live Preview (`LinkedIn`, `Image`, `PDF`) update immediately.
  - Explicit human approval (`Approve`, `Reject`, `Approve & Schedule`) before publishing.
- **Template Library (`/templates`)** — Create, edit, and duplicate reusable LinkedIn post templates.
- **Brand & Safety Settings (`/settings`)** — Configure brand colors, defaults, **Safe Test Mode** (dry-run guardrails), and test the **OpenRouter Free Subagent Router**.
- **Interactive API Docs (`/api/docs`)** — OpenAPI specification available at `/api/openapi.json`.

---

## Tech Stack

- **Framework:** Next.js `16.5.1` (App Router), React `19`, TypeScript `5`
- **Styling:** Tailwind CSS `4`, Lucide React
- **Database & ORM:** PostgreSQL `16` (`docker-compose.yml`), Prisma `6.19.3`
- **Auth & Validation:** JWT HTTP-only session cookies (`jose`), `bcryptjs`, `zod`
- **AI Providers:** OpenRouter (`https://openrouter.ai/api/v1`) and local Ollama (`http://localhost:11434`)

---

## Project Structure

```text
├── prisma/
│   ├── schema.prisma        # PostgreSQL data models (11 tables)
│   ├── migrations/          # Prisma SQL migrations
│   └── seed.ts              # Initial demo user & system templates
├── src/
│   ├── app/                 # Next.js App Router pages & /api/* route handlers
│   ├── components/          # UI primitives, AppShell, AuthGateCard, AiModelPanel
│   ├── lib/                 # Prisma client, JWT auth, Zod schemas, AI usage helpers
│   ├── services/ai/         # OpenRouter, Ollama, and Subagent Router services
│   └── types/               # Shared TypeScript interfaces
├── docker-compose.yml       # Local PostgreSQL 16 service
└── .env.example             # Environment variable template (no real secrets)
```

---

## Getting Started

### 1. Prerequisites

- **Node.js** 20+ and **npm**
- **Docker Desktop** (for local PostgreSQL) or a local PostgreSQL 16 instance
- An **OpenRouter API key** (or local **Ollama** installation)

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your local values:

```bash
cp .env.example .env
```

Key variables in `.env`:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (matches `docker-compose.yml` by default) |
| `JWT_SECRET` | Random 32+ character secret used to sign JWT session cookies |
| `ENCRYPTION_KEY` | 64-hex-character AES-256-GCM key for stored OAuth tokens |
| `N8N_WEBHOOK_SECRET` | Shared webhook secret for workflow integrations |
| `SAFE_TEST_MODE` | `"true"` by default to prevent accidental live publishing |
| `AI_PROVIDER` | `"openrouter"` (default) or `"ollama"` |
| `OPENROUTER_API_KEY` | Your OpenRouter API key (server-side only; never exposed to browser) |
| `OLLAMA_BASE_URL` / `OLLAMA_MODEL` | Local Ollama endpoint and model when `AI_PROVIDER="ollama"` |

> **Security Note:** `.env` is ignored by `.gitignore`. Never commit `.env` or real API keys to version control.

### 4. Start PostgreSQL & Initialize the Database

```bash
docker compose up -d
npm run db:generate
npm run db:migrate
npm run db:seed
```

Default database connection (from `docker-compose.yml`):
- **Host:** `localhost`
- **Port:** `5432`
- **Database:** `linkedin_studio`
- **User:** `linkedin_user`

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle (`next build --webpack`) |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate` | Run Prisma migrations (`prisma migrate dev`) |
| `npm run db:seed` | Seed demo account and default templates |

---

## API Routes Overview

- **Auth:** `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Workspace & Briefs:** `GET /api/dashboard`, `GET/POST /api/briefs`, `GET/PUT /api/settings/brand`
- **Templates:** `GET/POST /api/templates`, `GET/PUT/DELETE /api/templates/[id]`, `POST /api/templates/[id]/duplicate`
- **Posts & Editor:** `GET /api/posts`, `GET/PATCH/DELETE /api/posts/[id]`, `POST /api/posts/[id]/regenerate`, `POST /api/posts/[id]/approve`, `POST /api/posts/[id]/reject`, `POST /api/posts/[id]/schedule`
- **AI Models & Telemetry:** `GET /api/ai/models`, `POST /api/ai/test`, `GET /api/ai/usage`
- **Health & Docs:** `GET /api/health`, `GET /api/docs`, `GET /api/openapi.json`

---

## Security & Secret Hygiene

- All API keys (`OPENROUTER_API_KEY`, `OPENAI_API_KEY`, `LINKEDIN_CLIENT_SECRET`) and secrets (`JWT_SECRET`, `ENCRYPTION_KEY`, `N8N_WEBHOOK_SECRET`) are loaded strictly on the server from `.env`.
- The UI only displays masked key hints (e.g., `sk-or-...xxxx`) returned by server endpoints.
- `.env*` (except `.env.example`), `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.log`, `/storage`, `/node_modules`, and `/.next/` are excluded via `.gitignore`.
