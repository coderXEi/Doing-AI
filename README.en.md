

# Doing‑AI

A modern full‑stack workspace for recording, collaboration, generation, and governance.

![Monorepo](https://img.shields.io/badge/Monorepo-pnpm%20workspace-blue)
![License](https://img.shields.io/badge/License-Proprietary-red)
![Node](https://img.shields.io/badge/Node-%3E=18.0.0-brightgreen)
![NestJS](https://img.shields.io/badge/NestJS-10.x-red)
![Vue](https://img.shields.io/badge/Vue-3.x-%2334C759)
![Next.js](https://img.shields.io/badge/Next.js-15/16-black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-blue)
![Stars](https://img.shields.io/github/stars/doing-magic/donig-ai?style=social)
![Forks](https://img.shields.io/github/forks/doing-magic/donig-ai?style=social)
![Issues](https://img.shields.io/github/issues/doing-magic/donig-ai)
![PRs](https://img.shields.io/github/issues-pr/doing-magic/donig-ai)
![Last Commit](https://img.shields.io/github/last-commit/doing-magic/donig-ai)


It ships with PostgreSQL/Redis configs and a Docker-based development setup.


## Apps

![Last Commit](https://img.shields.io/github/last-commit/doing-magic/donig-ai)

This repository is a pnpm monorepo that aggregates a NestJS backend, a Vue3 admin panel, a Next.js web content site and a collaborative app, and also provides PostgreSQL/Redis scripts and a Docker based development environment.

---

## Directory overview

| App / Dir | Stack | Port (default) | Notes |
|-----------|-------|----------------|-------|
| `apps/server` | NestJS 10 + TypeORM + PostgreSQL + Redis | 8080 | Core backend service (auth, users, orgs, files, tasks, monitoring, etc.) |
| `apps/admin` | Vue3 + Vite + Element-Plus | 8888 | Admin panel (proxy to backend) |
| `apps/web` | Next.js 16 + Tailwind | 3000 | Content portal / blog / multi-language site |
| `apps/o-web` | Next.js 16 + TipTap collab | 3001 (example) | Collaborative editor, real-time docs, AI extension playground |
| `apps/server/db` | SQL scripts | - | MySQL init scripts (legacy) and PostgreSQL scripts |
| `.devcontainer/docker-compose.yml` | Docker | 5432 / 6379 | Local Postgres / Redis development environment |

> The project uses PostgreSQL + Redis by default in the backend config (`dev.yml` / `test.yml`). Legacy MySQL scripts are kept for migration reference.


## Key Features

### Highlights



## Requirements

| Component | Recommended Version | Notes |
|-----------|---------------------|-------|
| Node.js | >= 18 | Required for backend and Next.js compatibility |
| pnpm | >= 8 | Monorepo package manager |
| PostgreSQL | >= 14 (scripts use 17 image) | Main database |
| Redis | >= 6 | Cache / sessions / rate limiting |
| Git | >= 2.0 | Version control |
| Docker (optional) | Latest | Quick start dependencies |


## Install & Start

### 1. Clone and enter

```bash
git clone https://github.com/doing-magic/donig-ai.git
cd donig-ai
```

### 2. Install dependencies (root)

### 5. Config files

Backend config path: `apps/server/src/config/`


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
```

### 6. Frontend env example (`apps/admin`)

`.env.development`:

```env
VITE_APP_TITLE=Doing Admin
VITE_APP_BASE_API=/dev-api
```

Vite proxy example:

You can create a concurrent dev script in the root for parallel startups (e.g., using `concurrently`).


## Docker (dev)

Compose file: `.devcontainer/docker-compose.yml`

```yaml
services:

  doing-postgres:
    image: bitnami/postgresql:17.5.0
    environment:
      - POSTGRESQL_USERNAME=postgres
      - POSTGRESQL_PASSWORD=123456
      - POSTGRESQL_DATABASE=doing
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


## License (Proprietary / Commercial)

This project is proprietary software. All rights reserved.


For commercial licensing, please open an issue to contact the repository owner.

— Copyright © doing‑magic. All rights reserved.
