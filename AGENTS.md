# Repository Guidelines

> This file is the single source of truth for AI agents and human contributors.
> Read it fully before making any changes to the codebase.

---

## Project Overview

**doing-ai** is a full-stack AI-powered productivity platform built as a **pnpm monorepo** managed with **Turborepo**.

| App / Package | Tech Stack | Role |
|---|---|---|
| `apps/server` | NestJS 11, TypeORM, Postgres, Redis | REST + WebSocket API (port **8080**) |
| `apps/web` | Next.js 15, Ant Design X, Zustand | End-user web frontend (port **3001**) |
| `apps/admin` | Vue 3, Vite, Element Plus | Admin dashboard (port **8888**) |
| `apps/desktop` | Electron, electron-vite | Desktop client |
| `packages/hooks` | TypeScript | Shared React hooks |
| `packages/provider` | TypeScript | Shared React context providers |
| `packages/ui` | TypeScript | Shared UI primitives |

Infrastructure (Postgres 16 w/ pgvector, Redis 7) is defined in `.devcontainer/docker-compose.yml`.

---

## Dev Environment Setup

### Prerequisites

- **Node.js** 22.x (see `engines` field in `apps/web/package.json`)
- **pnpm** 10.x — install via `npm i -g pnpm@10`
- **Docker** — for the local database services

### First-time setup

```bash
# 1. Install all dependencies from the repo root
pnpm install

# 2. Start Postgres and Redis in the background
pnpm run docker:start

# 3. Copy server config and fill in any required secrets
cp apps/server/src/config/dev.yml apps/server/src/config/dev.local.yml
# Edit dev.local.yml — see "Configuration & Security" section below

# 4. Start services in separate terminals
pnpm run dev:server   # NestJS API      → http://localhost:8080
pnpm run dev:admin    # Vue admin       → http://localhost:8888
pnpm run dev:web      # Next.js web     → http://localhost:3001
```

### Infrastructure helpers

```bash
pnpm run docker:start   # Start Postgres + Redis
pnpm run docker:stop    # Stop containers
pnpm run docker:logs    # Tail container logs
```

### Package navigation tips

- To confirm a package's name, check the `name` field in its own `package.json` — **ignore** the root-level one.
- Use `pnpm --filter <package_name>` to scope any pnpm command to a single package:
  ```bash
  pnpm --filter server <script>
  pnpm --filter web    <script>
  pnpm --filter admin  <script>
  ```
- Use `turbo run <task> --filter <package_name>` to run a Turborepo task for a specific package:
  ```bash
  pnpm turbo run build --filter server
  pnpm turbo run lint  --filter web
  ```

---

## Build Commands

| Target | Command |
|---|---|
| Server (test build) | `pnpm -C apps/server build:test` |
| Web | `pnpm -C apps/web build` |
| Admin (production) | `pnpm -C apps/admin build:prod` |
| Admin (staging) | `pnpm -C apps/admin build:stage` |

---

## Coding Style & Naming Conventions

- **Indentation**: 2 spaces, LF line endings, no trailing whitespace — enforced by `.editorconfig`.
- **Linting**: ESLint via `eslint.config.mjs`; run `pnpm run lint` or auto-fix with `pnpm run lint:fix`.
- **Formatting**: Prettier via `prettier.config.mjs`; run `pnpm run prettier` to format everything.
- **Type checking**: `pnpm run tsc` runs `tsc --noEmit` across all apps in parallel.
- **Editor TypeScript**: `.vscode/settings.json` points `typescript.tsdk` at the workspace TypeScript (`node_modules/typescript/lib`, currently 5.9.3). Keep it in sync with the version CI uses — VS Code's bundled compiler may be newer (e.g. 6.x), and TypeScript 6+ **no longer auto-loads `node_modules/@types`**, plus new `ignoreDeprecations` values (e.g. `"6.0"`) are rejected by 5.x (`error TS5103`). If a global type like `describe`/`jest` is unresolved in the IDE, declare it explicitly in the package's tsconfig `types` array (see `apps/server/tsconfig.json`).
- **Combined check**: `pnpm run lint` = lint script + TypeScript type check.
- **Pre-commit**: lint-staged runs Prettier + ESLint automatically on staged files (`.lintstagedrc.mjs`).

After moving files or changing imports, always run:
```bash
pnpm run lint          # ESLint + tsc across all apps
pnpm run tsc           # Type-check only
```

---

## Testing Instructions

CI workflows live in `.github/workflows/`. Always make sure all tests pass before opening a PR.

### Backend — server (`apps/server`)

```bash
# Unit tests (Jest)
pnpm -C apps/server test

# Watch mode
pnpm -C apps/server test:watch

# Coverage report
pnpm -C apps/server test:cov

# Run a single test by name
pnpm -C apps/server test -- --testNamePattern="<test name>"

# E2E tests (requires running Postgres + Redis)
pnpm run e2e:server
```

- Unit test files follow the `*.spec.ts` naming convention alongside source files.
- E2E specs live in `apps/server/test/*.e2e-spec.ts`.
- Run `pnpm run docker:start` before executing e2e tests.

### Frontend — web (`apps/web`) & admin (`apps/admin`)

> The `test:web` and `test:admin` scripts start dev servers in test mode rather than running a test runner. Add framework-specific tests (e.g., Vitest, Playwright) as needed.

```bash
pnpm run test:web      # Starts Next.js in test mode
pnpm run test:admin    # Starts Vite in test mode
```

### General rules

- **Add or update tests** for any code you change, even if not explicitly asked.
- Fix all test and type errors before merging — the suite must be fully green.
- When changing core logic, include a coverage run: `pnpm -C apps/server test:cov`.

---

## Commit Guidelines

This project follows **Conventional Commits** enforced by `commitlint` (`.commitlintrc.mjs`).

### Format

```
[emoji] <type>[(<scope>)]: <subject>
```

- Emoji prefix is **optional**.
- `scope` is optional but recommended for clarity (e.g., `auth`, `ai`, `upload`).
- Header must not exceed **150 characters**.
- `subject` must not be empty.

### Allowed types

| Type | When to use |
|---|---|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, no logic change |
| `refactor` | Code restructure without feature/fix |
| `perf` | Performance improvement |
| `test` | Adding or updating tests |
| `build` | Build system or dependency changes |
| `ci` | CI/CD configuration |
| `chore` | Miscellaneous maintenance |
| `revert` | Reverting a previous commit |
| `types` | TypeScript type definitions |

### Examples

```
feat(ai): add streaming response support for chat module
fix(auth): resolve token refresh race condition
chore: upgrade pnpm to 10.28.2
✨ feat(upload): support multi-file batch upload
```

---

## PR Instructions

### Before opening a PR

```bash
pnpm run lint          # Must pass with zero errors
pnpm -C apps/server test        # Must be green (if server changed)
pnpm run e2e:server    # Must pass (if server changed)
pnpm run tsc           # Must have zero type errors
```

### PR title format

```
[<app>] <Conventional Commit subject>
```

Examples:
- `[server] feat(ai): add tool-calling support`
- `[web] fix(editor): prevent duplicate block insertion`
- `[admin] chore: upgrade Element Plus to 2.9`

### PR description

Use `.github/PULL_REQUEST_TEMPLATE.md`. Required fields:

1. **Change type** — check one of: `feat / fix / docs / style / refactor / perf / test / build / ci / chore / revert / types`
2. **Related Issue** — link with `Fixes #<n>`, `Closes #<n>`, or `Related to #<n>`
3. **Description of Change** — bilingual (English + Chinese) in the provided table
4. **How to Test** — steps to verify the change locally
5. **Screenshots / Videos** — required for any UI change (before/after table)

---

## Configuration & Security

### Server config

| File | Purpose |
|---|---|
| `apps/server/src/config/dev.yml` | Development defaults (checked in, no real secrets) |
| `apps/server/src/config/test.yml` | Test environment overrides |

Key config sections in `dev.yml`:

- `app.port` — API port (default `8080`)
- `db.postgres` — Postgres connection (default password `<POSTGRES_PASSWORD>` for local Docker)
- `redis` — Redis connection (default password `<REDIS_PASSWORD>` for local Docker)
- `jwt.secretkey` — **must be replaced** in any non-local environment
- `cos` — Tencent Cloud COS settings (leave empty for local file storage)

### Admin config

- `apps/admin/.env.development` — Vite environment variables for the admin app.

### Security rules

- **Never commit real secrets** (API keys, production passwords, JWT secrets).
- Use placeholder values (e.g., `your_secret_key_here`) and document them with comments.
- The `apps/server/src/config/dev.yml` default credentials are for local Docker only — rotate all secrets before any deployment.
- JWT `secretkey` and `refreshExpiresIn` must be configured per environment via CI secrets or a secrets manager in production.
