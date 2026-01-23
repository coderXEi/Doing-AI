<div align="center">
  <a name="readme-top"></a>

  # Doing-AI

  <p>🧠 <strong>记录 · 协作 · 生成 · 治理</strong> —— 多应用协同的现代全栈 AI 工作平台。</p>

  **简体中文** · [English](./README.md)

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

  <sup>面向团队的安全、可组合、AI 原生工作空间。</sup>
</div>

<details>
  <summary><kbd>目录</kbd></summary>

  - [概览](#概览)
  - [Monorepo 应用清单](#monorepo-应用清单)
  - [核心能力](#核心能力)
  - [AI 模块概览](#ai-模块概览)
  - [系统要求](#系统要求)
  - [快速开始](#快速开始)
  - [Docker 开发环境](#docker-开发环境)
  - [常见问题](#常见问题)
  - [许可证](#许可证)
</details>

---

## 概览

Doing-AI 是一个 **pnpm monorepo**，集成 NestJS 后端服务、Vue 3 管理台、Next.js 协作工作区和 Electron 桌面客户端。项目内置 PostgreSQL + Redis 的本地开发基础设施，并提供可插拔的 AI 能力栈。

[![][back-to-top]](#readme-top)

---

## Monorepo 应用清单

| 应用/目录 | 技术栈 | 端口 | 说明 |
| --- | --- | --- | --- |
| `apps/server` | NestJS 10 + TypeORM + PostgreSQL + Redis | 8080 | 核心后端：认证、用户、组织、文件、任务、监控、AI 模块 |
| `apps/admin` | Vue 3 + Vite + Element Plus | 8888 | 管理控制台 |
| `apps/web` | Next.js 16 + TipTap | 3001 | 协作工作区 & AI 编辑器 |
| `apps/desktop` | Electron + Vue 3 | 桌面应用 | 跨平台客户端 |
| `packages/*` | 共享库 | — | 共享 hooks、UI 组件、provider 能力 |
| `.devcontainer` | Docker Compose | 5432/6379 | PostgreSQL + Redis 开发环境 |

**存储层**：PostgreSQL（启用 pgvector）+ Redis 缓存/会话/通知。

[![][back-to-top]](#readme-top)

---

## 核心能力

- 🧠 **AI 模块** — 多服务商接入、模型注册、密钥加密、知识库 RAG 检索
- 📚 **知识库** — 文件上传、文档解析、向量切片、pgvector 语义检索
- 🔐 **身份认证** — JWT + RBAC，多租户隔离
- 🛡️ **安全治理** — Helmet、限流、防护与审计
- ⚡ **性能优化** — Redis 缓存、会话管理、实时信号
- 🏗️ **现代架构** — 环境分层、类型安全、Monorepo 依赖治理
- 🐳 **开发体验** — Docker Compose 一键启动

[![][back-to-top]](#readme-top)

---

## AI 模块概览

```text
apps/server/src/module/ai/
├── provider/                # AI 服务商管理
│   ├── entities/
│   │   ├── provider.entity.ts       # 服务商配置（多租户）
│   │   ├── provider-model.entity.ts # 模型注册
│   │   └── api-key.entity.ts        # API Key 加密管理
│   ├── provider.service.ts
│   └── provider.controller.ts
└── knowledge/               # 知识库 & RAG
    ├── entities/
    │   ├── knowledge-file.entity.ts # 知识库 + 文件映射
    │   ├── document.entity.ts       # 文档解析
    │   ├── chunk.entity.ts          # 向量切片
    │   ├── embedding.entity.ts      # pgvector 向量
    │   └── rag-eval.entity.ts       # RAG 评估审计
    ├── knowledge.service.ts
    └── knowledge.controller.ts
```

[![][back-to-top]](#readme-top)

---

## 系统要求

| 组件 | 版本 | 说明 |
| --- | --- | --- |
| **Node.js** | >= 18.0.0 | 后端 + Next.js 运行时 |
| **pnpm** | >= 8.0 | Monorepo 包管理器 |
| **PostgreSQL** | >= 14 | 主数据库（Docker 使用 17） |
| **pgvector** | >= 0.5 | 向量扩展 |
| **Redis** | >= 6.0 | 缓存 & 会话 |
| **Docker** | 最新 | 可选本地基础设施 |
| **Git** | >= 2.0 | 版本控制 |

[![][back-to-top]](#readme-top)

---

## 快速开始

### 1) 安装依赖

```bash
git clone https://github.com/doing-magic/doing-ai.git
cd doing-ai
pnpm install
```

### 2) 启动数据库与缓存

```bash
pnpm run docker:start
```

> 手动方式：`docker-compose -f .devcontainer/docker-compose.yml up -d`

### 3) 配置环境

**后端配置**（`apps/server/src/config/dev.yml`）：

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

**管理端配置**（`apps/admin/.env.development`）：

```env
VITE_APP_TITLE=Doing Admin
VITE_APP_BASE_API=/dev-api
VITE_API_BASE_URL=http://localhost:8080
```

### 4) 启动应用

```bash
pnpm run dev:server
pnpm run dev:admin
pnpm run dev:web
```

### 5) 访问地址

| 应用 | 地址 |
| --- | --- |
| 后端 API | http://localhost:8080 |
| 管理控制台 | http://localhost:8888 |
| Web 工作区 | http://localhost:3001 |

> 开发环境默认启用 `synchronize: true`，数据库会自动建表。

[![][back-to-top]](#readme-top)

---

## Docker 开发环境

`.devcontainer/docker-compose.yml` 提供以下服务：

- PostgreSQL 17（启用 pgvector）
- Redis 7（带密码）

常用命令：

```bash
pnpm run docker:start
pnpm run docker:logs
pnpm run docker:stop
```

验证连接：

```bash
psql -h localhost -U postgres -d doing
redis-cli -h localhost -p 6379
```

[![][back-to-top]](#readme-top)

---

## 常见问题

**Q：如何连接远程数据库？**
修改 `apps/server/src/config/dev.yml` 中的 `db.postgres.host`。

**Q：如何修改 Redis 密码？**
同时更新 `.devcontainer/docker-compose.yml` 与 `apps/server/src/config/dev.yml`。

**Q：端口冲突怎么办？**
调整 `apps/*/vite.config.ts` 或 `apps/server/src/main.ts` 中的端口。

**Q：如何调试后端？**
使用 VS Code 的 NestJS 调试配置或 `pnpm run dev:server -- --debug`。

[![][back-to-top]](#readme-top)

---

## 许可证

本项目为 **专有（Proprietary）** 软件。未授权复制、分发、公开传播或商用均被禁止，亦不得进行反向工程或移除版权声明。

商业授权或合作需求请提交 Issue 联系仓库所有者。

© 2024-2025 doing-hub. All rights reserved.

<!-- LINK GROUP -->
[back-to-top]: https://img.shields.io/badge/-BACK_TO_TOP-151515?style=flat-square
