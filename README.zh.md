# Doing-AI

🧠 **记录 · 协作 · 生成 · 治理** —— 多应用协同的现代全栈 AI 工作平台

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

本项目是一个 **pnpm monorepo**，集成 NestJS 后端服务、Vue3 管理后台、Next.js 协作编辑平台，提供完整的数据库、缓存、和容器化开发环境。

---

## 📦 项目结构一览

| 应用/目录 | 技术栈 | 端口 | 说明 |
|-----------|--------|------|------|
| `apps/server` | NestJS 10 + TypeORM + PostgreSQL + Redis | 8080 | 核心后端（认证、用户、组织、文件、任务、监控、AI 模块） |
| `apps/admin` | Vue3 + Vite + Element-Plus | 8888 | 管理后台面板 |
| `apps/web` | Next.js 16 + TipTap | 3001 | 协作编辑、实时文档、AI 扩展 |
| `apps/desktop` | Electron + Vue3 | 桌面应用 | 跨平台桌面端 |
| `packages/*` | 共享库 | - | 跨应用的 hooks、UI 组件库 |
| `.devcontainer` | Docker Compose | 5432/6379 | PostgreSQL + Redis 开发环境 |

**💾 存储方案**：PostgreSQL（支持 pgvector 向量搜索）+ Redis 缓存和会话管理

---

## ✨ 核心特性

- 🧠 **AI 模块** — 多服务商接入、模型配置、密钥加密管理、知识库 RAG 检索
- 📚 **知识库系统** — 文件上传、文档解析、向量切片、语义搜索（pgvector）
- 🔐 **身份认证** — JWT + RBAC、多租户隔离、路由权限控制
- 🛡️ **安全治理** — Helmet、请求限流、操作审计日志
- ⚡ **高效缓存** — Redis 分布式缓存、会话管理、实时通知
- 🏗️ **现代架构** — 环境分离（dev/test/prod）、类型安全、Monorepo 依赖管理
- 🐳 **容器化开发** — Docker Compose 一键启动、完整开发环境

---

## AI 模块架构

```text
apps/server/src/module/ai/
├── provider/                # AI 服务商管理
│   ├── entities/
│   │   ├── provider.entity.ts      # 服务商配置（支持多用户隔离）
│   │   ├── provider-model.entity.ts # 模型配置
│   │   └── api-key.entity.ts       # API Key 管理
│   ├── provider.service.ts
│   └── provider.controller.ts
│
└── knowledge/               # 知识库 & RAG
    ├── entities/
    │   ├── knowledge-file.entity.ts  # 知识库 + 文件关联
    │   ├── document.entity.ts        # 解析后的文档
    │   ├── chunk.entity.ts           # 文档切片
    │   ├── embedding.entity.ts       # 向量嵌入 (pgvector)
    │   └── rag-eval.entity.ts        # RAG 评估审计
    ├── knowledge.service.ts
    └── knowledge.controller.ts
```

---

## 📋 系统要求

| 组件 | 版本 | 说明 |
|------|------|------|
| **Node.js** | >= 18.0.0 | 统一后端与 Next.js 支持 |
| **pnpm** | >= 8.0 | Monorepo 包管理器 |
| **PostgreSQL** | >= 14 | 主数据库（Docker 17 版） |
| **pgvector** | >= 0.5 | PostgreSQL 向量扩展 |
| **Redis** | >= 6.0 | 缓存和会话存储 |
| **Docker** | 最新 | 容器化开发环境（可选） |
| **Git** | >= 2.0 | 版本控制 |

---

## 🚀 快速开始

### 1. 环境准备

```bash
# 克隆项目
git clone https://github.com/doing-magic/donig-ai.git
cd donig-ai

# 安装依赖（一次性）
pnpm install
```

### 2. 启动数据库和缓存（Docker）

```bash
# 快速启动 PostgreSQL + Redis
pnpm run docker:start
```

> 或手动启动：`docker-compose -f .devcontainer/docker-compose.yml up -d`

### 3. 配置环境变量

**后端配置** (`apps/server/src/config/dev.yml`)：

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

# AI 密钥加密（必需）
KEY_VAULT_SECRET: 'your-32-byte-secret-key-here'
```

**前端配置** (`apps/admin/.env.development`)：

```env
VITE_APP_TITLE=Doing Admin
VITE_APP_BASE_API=/dev-api
VITE_API_BASE_URL=http://localhost:8080
```

### 4. 启动应用

**方案 A：分别启动**
```bash
# 终端 1：后端
pnpm run dev:server

# 终端 2：管理后台
pnpm run dev:admin

# 终端 3：Web 协作编辑
pnpm run dev:web
```

### 5. 访问应用

| 应用 | 地址 | 说明 |
|------|------|------|
| 后端 API | http://localhost:8080 | NestJS 服务 |
| 管理后台 | http://localhost:8888 | Vue3 后台 |
| Web 协作 | http://localhost:3001 | Next.js 应用 |

### 6. 数据库初始化

PostgreSQL 在开发环境默认自动建表（`synchronize: true`），无需手动迁移。

> **生产环境**：禁用自动同步，使用迁移工具管理 schema

---

## 🐳 Docker 开发环境

**配置文件**：`.devcontainer/docker-compose.yml`

包含预配置的服务：
- PostgreSQL 17（pgvector 已启用）
- Redis 7（持久化 + 密码保护）

**快速启动**：

```bash
# 启动
pnpm run docker:start

# 查看日志
pnpm run docker:logs

# 停止
pnpm run docker:stop
```

**验证连接**：
```bash
# PostgreSQL
psql -h localhost -U postgres -d doing

# Redis
redis-cli -h localhost -p 6379
```

---

## 📝 常见问题

### Q: 如何连接远程数据库？
A: 修改 `apps/server/src/config/dev.yml` 中的 `db.postgres.host` 为远程地址。

### Q: 如何修改 Redis 密码？
A: 更新 `.devcontainer/docker-compose.yml` 和 `apps/server/src/config/dev.yml`。

### Q: 端口已被占用怎么办？
A: 修改 `apps/*/vite.config.ts` 或 `apps/server/src/main.ts` 中的端口配置。

### Q: 如何调试后端？
A: 使用 VS Code 的 NestJS 调试配置或 `npm run dev:server -- --debug`。

---

## 📚 相关文档

- [英文文档](./README.md)
- [API 文档](./openApi.json)
- [开发指南](./DEVELOPMENT.md)（如有）

---

## 📄 许可证

本项目为**专有（Proprietary）**软件，所有权利保留：

✋ **禁止行为**：
- 未授权复制、分发、公开传播或商用
- 反向工程、反编译或反汇编
- 移除或修改版权声明

✅ **允许范围**：
- 获得授权后用于内部开发和测试

**商用授权或合作** → 提交 Issues 联系仓库所有者

© 2024-2025 doing-hub. All rights reserved.
