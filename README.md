

# Doing‑AI

A modern full-stack AI workspace for recording, collaboration, generation, and governance.

![Monorepo](https://img.shields.io/badge/Monorepo-pnpm%20workspace-blue)
![License](https://img.shields.io/badge/License-Proprietary-red)
![Node](https://img.shields.io/badge/Node-%3E=18.0.0-brightgreen)
![NestJS](https://img.shields.io/badge/NestJS-10.x-red)
![Vue](https://img.shields.io/badge/Vue-3.x-%2334C759)
![Next.js](https://img.shields.io/badge/Next.js-15/16-black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-blue)
![pgvector](https://img.shields.io/badge/pgvector-0.7-purple)
![Redis](https://img.shields.io/badge/Redis-7-red)
![Stars](https://img.shields.io/github/stars/doing-magic/donig-ai?style=social)
![Forks](https://img.shields.io/github/forks/doing-magic/donig-ai?style=social)
![Issues](https://img.shields.io/github/issues/doing-magic/donig-ai)
![PRs](https://img.shields.io/github/issues-pr/doing-magic/donig-ai)
![Last Commit](https://img.shields.io/github/last-commit/doing-magic/donig-ai)

This repository is a pnpm monorepo that aggregates a NestJS backend, a Vue3 admin panel, a Next.js web content site with collaborative editing, and provides PostgreSQL/Redis scripts along with a Docker-based development environment.

---

## Directory Overview

| App / Directory | Stack | Port (default) | Description |
|-----------------|-------|----------------|-------------|
| `apps/server` | NestJS 10 + TypeORM + PostgreSQL + Redis | 8080 | Core backend service (auth, users, orgs, files, tasks, monitoring, AI modules, etc.) |
| `apps/admin` | Vue3 + Vite + Element-Plus | 8888 | Admin panel (proxy to backend) |
| `apps/web` | Next.js 16 + TipTap collaboration | 3001 (example) | Collaborative editor, real-time docs, AI extension playground |
| `apps/server/db` | SQL scripts | - | PostgreSQL initialization and migration scripts |
| `.devcontainer/docker-compose.yml` | Docker | 5432 / 6379 | Local Postgres / Redis development environment |

> The backend uses **PostgreSQL** (with pgvector extension) and **Redis** by default (`dev.yml` / `test.yml`).

---

## Core Features

### Highlights

- **AI Module**: Multi-provider management, model configuration, encrypted API Key storage, knowledge base RAG
- **Knowledge Base**: File upload, document parsing, vector chunking, pgvector semantic search
- **Config Separation**: Load `dev.yml` / `test.yml` based on `NODE_ENV`
- **Auth & Identity**: JWT, RBAC, route whitelisting
- **Security & Governance**: Helmet, rate limiting, logging & auditing
- **Data & Cache**: PostgreSQL + TypeORM, Redis cache
- **Developer Experience**: Docker one-click service startup, Monorepo unified dependencies

---

## AI Module Architecture

```text
apps/server/src/module/ai/
├── provider/                # AI Provider Management
│   ├── entities/
│   │   ├── provider.entity.ts      # Provider config (multi-user isolation)
│   │   ├── provider-model.entity.ts # Model configuration
│   │   └── api-key.entity.ts       # API Key management
│   ├── provider.service.ts
│   └── provider.controller.ts
│
└── knowledge/               # Knowledge Base & RAG
    ├── entities/
    │   ├── knowledge-file.entity.ts  # Knowledge base + file association
    │   ├── document.entity.ts        # Parsed documents
    │   ├── chunk.entity.ts           # Document chunks
    │   ├── embedding.entity.ts       # Vector embeddings (pgvector)
    │   └── rag-eval.entity.ts        # RAG evaluation & audit
    ├── knowledge.service.ts
    └── knowledge.controller.ts
```


## Requirements

| Component | Recommended Version | Notes |
|-----------|---------------------|-------|
| Node.js | >= 18 | Required for backend and Next.js compatibility |
| pnpm | >= 8 | Monorepo package manager |
| PostgreSQL | >= 14 (scripts use 17 image) | Main database |
| pgvector | >= 0.5 | Vector search extension |
| Redis | >= 6 | Cache / sessions / rate limiting |
| Git | >= 2.0 | Version control |
| Docker (optional) | Latest | Quick start dependencies |

---

## Installation & Startup

### 1. Clone and enter

```bash
git clone https://github.com/doing-magic/donig-ai.git
cd donig-ai
```

### 2. Install dependencies (root)

```bash
pnpm install
```

### 3. Start base services (optional: Docker)

```bash
# Use docker-compose in devcontainer (Postgres + Redis)
pnpm run docker:start
```

Compose file: `.devcontainer/docker-compose.yml`

### 4. Database initialization

PostgreSQL uses `synchronize: true` for auto table creation in development. For production/testing, disable auto-sync and use migration tools.

### 5. Configuration files

Backend config path: `apps/server/src/config/`

- `dev.yml` for local development (default 127.0.0.1 Postgres + Redis)
- `test.yml` for cloud-hosted Neon / Redis Cloud

Key example:

```yaml
db:
  postgres:
    host: '127.0.0.1'
    username: 'postgres'
    password: '123456'
    database: 'doing'
    port: 5432
redis:
  host: 'localhost'
  password: '123456'
  port: 6379
jwt:
  secretkey: 'you_secretkey'
# AI key encryption (for key_vaults field encryption)
KEY_VAULT_SECRET: 'your-32-byte-secret-key-here'
```

### 6. Frontend env example (`apps/admin`)

`.env.development`:

```env
VITE_APP_TITLE=Doing Admin
VITE_APP_BASE_API=/dev-api
```

Proxy in `vite.config.js`:

```js
proxy: {
  [VITE_APP_BASE_API]: { target: 'http://localhost:8080', changeOrigin: true, rewrite: p => p.replace(new RegExp('^' + VITE_APP_BASE_API), '') }
}
```

### 7. Start individual apps

```bash
# Backend
pnpm run dev:server
# Admin frontend
pnpm run dev:admin
# Web content site
pnpm run dev:web
```

### 8. Parallel development

You can create a concurrent dev script in the root for parallel startups (e.g., using `concurrently`).

---

## Docker Development Environment

Compose file: `.devcontainer/docker-compose.yml`

```yaml
services:
  doing-postgres:
    image: bitnami/postgresql:17.5.0
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=123456
      - POSTGRES_DB=doing
    ports:
      - "5432:5432"
  doing-redis:
    image: redis:7.2.8
    command: ["redis-server", "--requirepass", "123456", "--appendonly", "yes"]
    ports:
      - "6379:6379"
```

Start:

```bash
pnpm run docker:start
```

---

## License (Proprietary / Commercial)

This project is proprietary software. All rights reserved.

- Unauthorized copying, distribution, public transmission, sublicensing, commercial use, and removal/modification of copyright notices are prohibited.
- Reverse engineering, decompilation, or disassembly of the source code is prohibited.
- Use is only permitted within the scope of authorization for internal evaluation or development testing.
- Violations may be subject to legal action under applicable laws (including but not limited to copyright law, unfair competition law, and criminal law).

For commercial licensing or collaboration, please open an issue to contact the repository owner.

— Copyright © doing‑hub. All rights reserved.
