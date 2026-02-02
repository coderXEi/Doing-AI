# Repository Guidelines

## Project Structure & Module Organization
This is a pnpm monorepo. Application code lives in `apps/server` (NestJS API), `apps/admin` (Vue 3 + Vite admin), `apps/web` (Next.js web app), and `apps/desktop` (Electron client). Shared packages are in `packages/` (`hooks`, `provider`, `ui`). Local infra for Postgres and Redis is defined in `.devcontainer/`.

## Build, Test, and Development Commands
Run `pnpm install` at the repo root. For development, use `pnpm run dev:server`, `pnpm run dev:admin`, and `pnpm run dev:web` (ports 8080/8888/3001). Build per app with `pnpm -C apps/server build:test`, `pnpm -C apps/admin build:prod`, or `pnpm -C apps/web build`. Infra helpers: `pnpm run docker:start`, `pnpm run docker:stop`, `pnpm run docker:logs`. Quality checks: `pnpm run lint`, `pnpm run lint:fix`, `pnpm run tsc`.

## Coding Style & Naming Conventions
Formatting follows `.editorconfig` (2 spaces, LF, trim trailing whitespace). Use ESLint (`eslint.config.mjs`) and Prettier (`prettier.config.mjs`) via `pnpm run prettier`. Server unit tests use `*.spec.ts`; e2e specs live in `apps/server/test/*.e2e-spec.ts`.

## Testing Guidelines
Backend tests run with `pnpm -C apps/server test` and e2e with `pnpm run e2e:server`. Coverage is available via `pnpm -C apps/server test:cov` when changing core logic. Frontend "test" scripts (`pnpm run test:web`, `pnpm run test:admin`) start dev servers in test mode, so add framework-specific tests where appropriate.

## Commit & Pull Request Guidelines
Git history follows Conventional Commits with optional emoji prefixes, e.g. `feat(auth): ...` or `chore: ...`; commitlint enforces the type list and a 150-char header limit (`.commitlintrc.mjs`). PRs must use `.github/PULL_REQUEST_TEMPLATE.md`: select change type, link related issues, provide bilingual change notes, include testing status, and add screenshots for UI changes.

## Configuration & Security
Local config lives in `apps/server/src/config/dev.yml` and `apps/admin/.env.development`. Do not commit real secrets; document required keys with placeholders.
