

# Doing-AI

🧠 **Record · Collaborate · Generate · Govern** —— A modern full-stack AI workspace for multi-app synergy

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

This project is a **pnpm monorepo** that integrates NestJS backend service, Vue3 admin panel, Next.js collaborative editing platform, and provides complete database, cache, and containerized development environment.

---

## 📦 Project Structure

| App / Directory | Stack | Port | Description |
|-----------|--------|------|------|
| `apps/server` | NestJS 10 + TypeORM + PostgreSQL + Redis | 8080 | Core backend (authentication, users, organizations, files, tasks, monitoring, AI modules) |
| `apps/admin` | Vue3 + Vite + Element-Plus | 8888 | Admin panel |
| `apps/web` | Next.js 16 + TipTap | 3001 | Collaborative editing, real-time documents, AI extensions |
| `apps/desktop` | Electron + Vue3 | Desktop app | Cross-platform desktop client |
| `packages/*` | Shared libraries | - | Shared hooks, UI component libraries across apps |
| `.devcontainer` | Docker Compose | 5432/6379 | PostgreSQL + Redis development environment |

**💾 Storage Architecture**: PostgreSQL (with pgvector vector search support) + Redis caching and session management

---

## ✨ Core Features

- 🧠 **AI Module** — Multi-provider integration, model configuration, encrypted key management, knowledge base RAG retrieval
- 📚 **Knowledge Base System** — File upload, document parsing, vector chunking, semantic search (pgvector)
- 🔐 **Authentication** — JWT + RBAC, multi-tenant isolation, route permission control
- 🛡️ **Security & Governance** — Helmet, request rate limiting, operation audit logs
- ⚡ **Efficient Caching** — Redis distributed cache, session management, real-time notifications
- 🏗️ **Modern Architecture** — Environment separation (dev/test/prod), type safety, Monorepo dependency management
- 🐳 **Containerized Development** — Docker Compose one-click startup, complete development environment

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


## 📋 System Requirements

| Component | Version | Notes |
|------|------|------|
| **Node.js** | >= 18.0.0 | Unified backend and Next.js support |
| **pnpm** | >= 8.0 | Monorepo package manager |
| **PostgreSQL** | >= 14 | Main database (Docker 17 version) |
| **pgvector** | >= 0.5 | PostgreSQL vector extension |
| **Redis** | >= 6.0 | Cache and session storage |
| **Docker** | Latest | Containerized development environment (optional) |
| **Git** | >= 2.0 | Version control |

---

## 🚀 Quick Start

### 1. Environment Setup

```bash
# Clone the project
git clone https://github.com/doing-magic/donig-ai.git
cd donig-ai

# Install dependencies (one-time)
pnpm install
```

### 2. Start Database and Cache (Docker)

```bash
# Quick start PostgreSQL + Redis
pnpm run docker:start
```

> Or manually start: `docker-compose -f .devcontainer/docker-compose.yml up -d`

### 3. Configure Environment Variables

**Backend Configuration** (`apps/server/src/config/dev.yml`):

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

# AI key encryption (required)
KEY_VAULT_SECRET: 'your-32-byte-secret-key-here'
```

**Frontend Configuration** (`apps/admin/.env.development`):

```env
VITE_APP_TITLE=Doing Admin
VITE_APP_BASE_API=/dev-api
VITE_API_BASE_URL=http://localhost:8080
```

### 4. Start Applications

**Option A: Start Separately**
```bash
# Terminal 1: Backend
pnpm run dev:server

# Terminal 2: Admin Panel
pnpm run dev:admin

# Terminal 3: Web Collaboration
pnpm run dev:web
```

**Option B: Start in Parallel**
```bash
# Create parallel script in root or use concurrently
pnpm run dev
```

### 5. Access Applications

| Application | Address | Notes |
|------|------|------|
| Backend API | http://localhost:8080 | NestJS service |
| Admin Panel | http://localhost:8888 | Vue3 admin |
| Web Collaboration | http://localhost:3001 | Next.js app |

### 6. Database Initialization

PostgreSQL automatically creates tables in development environment (`synchronize: true`), no manual migration needed.

> **Production Environment**: Disable auto-sync and use migration tools to manage schema

---

## 🐳 Docker Development Environment

**Configuration File**: `.devcontainer/docker-compose.yml`

Pre-configured services:
- PostgreSQL 17 (pgvector enabled)
- Redis 7 (persistence + password protected)

**Quick Start**:

```bash
# Start
pnpm run docker:start

# View logs
pnpm run docker:logs

# Stop
pnpm run docker:stop
```

**Verify Connection**:
```bash
# PostgreSQL
psql -h localhost -U postgres -d doing

# Redis
redis-cli -h localhost -p 6379
```

---

## 📝 FAQ

### Q: How to connect to a remote database?
A: Modify `db.postgres.host` in `apps/server/src/config/dev.yml` to the remote address.

### Q: How to change Redis password?
A: Update both `.devcontainer/docker-compose.yml` and `apps/server/src/config/dev.yml`.

### Q: Port already in use?
A: Modify the port configuration in `apps/*/vite.config.ts` or `apps/server/src/main.ts`.

### Q: How to debug the backend?
A: Use VS Code's NestJS debug configuration or `npm run dev:server -- --debug`.

---

## 📚 Related Documentation

- [Chinese Documentation](./README.zh.md)
- [API Documentation](./openApi.json)
- [Development Guide](./DEVELOPMENT.md) (if available)

---

## 📄 License

This project is **proprietary (Proprietary)** software, all rights reserved:

✋ **Prohibited Actions**:
- Unauthorized copying, distribution, public transmission, or commercial use
- Reverse engineering, decompilation, or disassembly
- Removal or modification of copyright notices

✅ **Permitted Scope**:
- Internal development and testing after authorization

**Commercial License or Collaboration** → Submit an issue to contact the repository owner

© 2024-2025 doing-hub. All rights reserved.
