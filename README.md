<div align="center">
  <a name="readme-top"></a>

  # Doing-AI

  <p>🧠 <strong>Record · Collaborate · Generate · Govern</strong> — a modern full-stack AI workspace for multi-app synergy.</p>

  **English** · [简体中文](./README.zh-CN.md)

  <p>
    <img alt="Monorepo" src="https://img.shields.io/badge/Monorepo-pnpm%20workspace-blue" />
    <img alt="License" src="https://img.shields.io/badge/License-Proprietary-red" />
    <img alt="Node" src="https://img.shields.io/badge/Node-%3E=18.0.0-brightgreen" />
    <img alt="NestJS" src="https://img.shields.io/badge/NestJS-10.x-red" />
    <img alt="Vue" src="https://img.shields.io/badge/Vue-3.x-%2334C759" />
    <img alt="Next.js" src="https://img.shields.io/badge/Next.js-15/16-black" />
    <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-17-blue" />
    <img alt="pgvector" src="https://img.shields.io/badge/pgvector-0.7-purple" />
    <img alt="Redis" src="https://img.shields.io/badge/Redis-7-red" />
  </p>
  <p>
    <img alt="Stars" src="https://img.shields.io/github/stars/doing-magic/doing-ai?style=social" />
    <img alt="Forks" src="https://img.shields.io/github/forks/doing-magic/doing-ai?style=social" />
    <img alt="Issues" src="https://img.shields.io/github/issues/doing-magic/doing-ai" />
    <img alt="PRs" src="https://img.shields.io/github/issues-pr/doing-magic/doing-ai" />
    <img alt="Last Commit" src="https://img.shields.io/github/last-commit/doing-magic/doing-ai" />
  </p>

  <sup>Built for teams that want a secure, composable, and AI-native workspace.</sup>
</div>

<details>
  <summary><kbd>Table of contents</kbd></summary>

  - [Overview](#overview)
  - [Monorepo Apps](#monorepo-apps)
  - [Core Capabilities](#core-capabilities)
  - [AI Module Map](#ai-module-map)
  - [System Requirements](#system-requirements)
  - [Quick Start](#quick-start)
  - [Docker Development](#docker-development)
  - [FAQ](#faq)
  - [License](#license)
</details>

---

## Overview

Doing-AI is a **pnpm monorepo** combining NestJS backend services, a Vue 3 admin console, a Next.js collaborative workspace, and an Electron desktop client. It ships with ready-to-run PostgreSQL + Redis development infrastructure and a modular AI stack for multi-provider integration.

[![][back-to-top]](#readme-top)

---

## Monorepo Apps

| App / Directory | Stack | Port | Description |
| --- | --- | --- | --- |
| `apps/server` | NestJS 10 + TypeORM + PostgreSQL + Redis | 8080 | Core backend: auth, users, orgs, files, tasks, monitoring, AI modules |
| `apps/admin` | Vue 3 + Vite + Element Plus | 8888 | Admin console |
| `apps/web` | Next.js 16 + TipTap | 3001 | Collaborative workspace & AI editor |
| `apps/desktop` | Electron + Vue 3 | Desktop app | Cross-platform desktop client |
| `packages/*` | Shared libraries | — | Shared hooks, UI components, providers |
| `.devcontainer` | Docker Compose | 5432/6379 | PostgreSQL + Redis dev stack |

**Storage layer**: PostgreSQL (pgvector enabled) + Redis for cache/session/notifications.

[![][back-to-top]](#readme-top)

---

## Core Capabilities

- 🧠 **AI Module** — multi-provider integration, model registry, encrypted key vault, knowledge-base RAG retrieval
- 📚 **Knowledge Base** — file uploads, document parsing, vector chunking, semantic search via pgvector
- 🔐 **Authentication** — JWT + RBAC with multi-tenant isolation
- 🛡️ **Security & Governance** — Helmet, request throttling, audit trails
- ⚡ **Performance** — Redis caching, session management, real-time signals
- 🏗️ **Modern Architecture** — environment separation, type-safe modules, monorepo dependency control
- 🐳 **Dev Experience** — Docker Compose one-click startup

[![][back-to-top]](#readme-top)

---

## AI Module Map

```text
apps/server/src/module/ai/
├── provider/                # AI provider management
│   ├── entities/
│   │   ├── provider.entity.ts       # Provider config (multi-tenant)
│   │   ├── provider-model.entity.ts # Model registry
│   │   └── api-key.entity.ts        # API key vault
│   ├── provider.service.ts
│   └── provider.controller.ts
└── knowledge/               # Knowledge base & RAG
    ├── entities/
    │   ├── knowledge-file.entity.ts # Knowledge base + file mapping
    │   ├── document.entity.ts       # Parsed documents
    │   ├── chunk.entity.ts          # Vector chunks
    │   ├── embedding.entity.ts      # pgvector embeddings
    │   └── rag-eval.entity.ts       # RAG evaluation audit
    ├── knowledge.service.ts
    └── knowledge.controller.ts
```

[![][back-to-top]](#readme-top)

---

## System Requirements

| Component | Version | Notes |
| --- | --- | --- |
| **Node.js** | >= 18.0.0 | Backend + Next.js runtime |
| **pnpm** | >= 8.0 | Monorepo package manager |
| **PostgreSQL** | >= 14 | Main database (Docker uses 17) |
| **pgvector** | >= 0.5 | Vector extension |
| **Redis** | >= 6.0 | Cache & session store |
| **Docker** | Latest | Optional for local infra |
| **Git** | >= 2.0 | Version control |

[![][back-to-top]](#readme-top)

---

## Quick Start

### 1) Install Dependencies

```bash
git clone https://github.com/doing-magic/doing-ai.git
cd doing-ai
pnpm install
```

### 2) Start Database & Cache

```bash
pnpm run docker:start
```

> Manual alternative: `docker-compose -f .devcontainer/docker-compose.yml up -d`

### 3) Configure Environment

**Backend** (`apps/server/src/config/dev.yml`):

```yaml
db:
  postgres:
    host: '127.0.0.1'
    port: 5432
    username: 'postgres'
    password: '123456'
    database: 'doing'

redis:
  host: 'localhost'
  port: 6379
  password: '123456'

jwt:
  secretkey: 'your-secret-key-min-32-chars'
  expiresIn: 24h

KEY_VAULT_SECRET: 'your-32-byte-secret-key-here'
```

**Admin UI** (`apps/admin/.env.development`):

```env
VITE_APP_TITLE=Doing Admin
VITE_APP_BASE_API=/dev-api
VITE_API_BASE_URL=http://localhost:8080
```

### 4) Run Apps

```bash
pnpm run dev:server
pnpm run dev:admin
pnpm run dev:web
```

### 5) Access URLs

| Application | URL |
| --- | --- |
| Backend API | http://localhost:8080 |
| Admin Console | http://localhost:8888 |
| Web Workspace | http://localhost:3001 |

> PostgreSQL uses `synchronize: true` in development, so tables are created automatically.

[![][back-to-top]](#readme-top)

---

## Docker Development

Services provisioned in `.devcontainer/docker-compose.yml`:

- PostgreSQL 17 (pgvector enabled)
- Redis 7 (password protected)

Common commands:

```bash
pnpm run docker:start
pnpm run docker:logs
pnpm run docker:stop
```

Connection checks:

```bash
psql -h localhost -U postgres -d doing
redis-cli -h localhost -p 6379
```

[![][back-to-top]](#readme-top)

---

## FAQ

**Q: How do I connect to a remote database?**
Update `db.postgres.host` in `apps/server/src/config/dev.yml`.

**Q: How do I change the Redis password?**
Update both `.devcontainer/docker-compose.yml` and `apps/server/src/config/dev.yml`.

**Q: Port conflict?**
Adjust the port in `apps/*/vite.config.ts` or `apps/server/src/main.ts`.

**Q: How do I debug the backend?**
Use the NestJS debug config in VS Code or `pnpm run dev:server -- --debug`.

[![][back-to-top]](#readme-top)

---

## License

This project is **proprietary**. Unauthorized copying, distribution, public transmission, or commercial use is prohibited. Reverse engineering and removal of copyright notices are not allowed.

For commercial licensing or collaboration, please open an issue with the repository owner.

© 2024-2025 doing-hub. All rights reserved.

<!-- LINK GROUP -->
[back-to-top]: https://img.shields.io/badge/-BACK_TO_TOP-151515?style=flat-square
