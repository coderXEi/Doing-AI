# Doing‑AI

记录、协作、生成与治理：多应用协同的现代全栈工作平台。

![Monorepo](https://img.shields.io/badge/Monorepo-pnpm%20workspace-blue)
![License](https://img.shields.io/badge/License-Proprietary-red)
![Node](https://img.shields.io/badge/Node-%3E=18.0.0-brightgreen)
![NestJS](https://img.shields.io/badge/NestJS-10.x-red)
![Vue](https://img.shields.io/badge/Vue-3.x-%2334C759)
![Next.js](https://img.shields.io/badge/Next.js-15/16-black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-blue)
![Redis](https://img.shields.io/badge/Redis-7-red)
![Stars](https://img.shields.io/github/stars/doing-magic/donig-ai?style=social)
![Forks](https://img.shields.io/github/forks/doing-magic/donig-ai?style=social)
![Issues](https://img.shields.io/github/issues/doing-magic/donig-ai)
![PRs](https://img.shields.io/github/issues-pr/doing-magic/donig-ai)
![Last Commit](https://img.shields.io/github/last-commit/doing-magic/donig-ai)

本仓库为 pnpm monorepo：聚合 NestJS 后端、Vue3 管理后台、Next.js Web 内容站与协作应用，并提供 PostgreSQL / Redis 脚本与 Docker 开发环境。

---

## 目录速览

| 应用/目录 | 技术栈 | 端口(默认) | 说明 |
|-----------|--------|-----------|------|
| `apps/server` | NestJS 10 + TypeORM + PostgreSQL + Redis | 8080 | 核心后端服务（权限、用户、组织、文件、任务、监控等） |
| `apps/admin` | Vue3 + Vite + Element-Plus | 8888 | 管理后台（基于若依思想的重构）通过代理访问后端 |
| `apps/web` | Next.js 16 + TipTap 协作 | 3001(示例) | 协作式编辑、实时文档、AI 扩展实验空间 |
| `apps/server/db` | SQL 脚本 | - | MySQL 初始化（兼容旧结构）与 PostgreSQL 初始化（精简）脚本 |
| `.devcontainer/docker-compose.yml` | Docker | 5432 / 6379 | 本地 Postgres / Redis 快速环境 |

> 当前后端配置默认使用 **PostgreSQL** 与 **Redis**（`dev.yml` / `test.yml`），早期 MySQL 脚本保留用于迁移参考。

---

## 核心特性概述

### 特性速览

- 配置分离：按 `NODE_ENV` 加载 `dev.yml` / `test.yml`
- 权限与身份：JWT、RBAC、路由白名单
- 安全与治理：Helmet、限流、日志与审计
- 数据与缓存：PostgreSQL + TypeORM、Redis 缓存
- 开发体验：Docker 一键启服务、Monorepo 统一依赖

---

## 环境要求

| 组件 | 推荐版本 | 说明 |
|------|----------|------|
| Node.js | >= 18 | 统一后端与 Next 最新特性支持 |
| pnpm | >= 8 | Monorepo 高效包管理 |
| PostgreSQL | >= 14 (脚本使用 17 镜像) | 主数据库 |
| Redis | >= 6 | 缓存 / 会话 / 限流 |
| Git | >= 2.0 | 版本管理 |
| Docker (可选) | 最新 | 快速启动基础服务 |

---

## 安装与启动

### 1. 克隆与进入

```bash
git clone https://github.com/doing-magic/Doing-Pro.git
cd Doing-Pro
```

### 2. 安装依赖（根目录一次性）

```bash
pnpm install
```

### 3. 启动基础服务（可选：Docker）

```bash
# 使用 devcontainer 内的 docker-compose（Postgres + Redis）
pnpm run docker:start
```

对应文件：`.devcontainer/docker-compose.yml`

### 4. 数据库初始化

PostgreSQL 默认在开发环境由 `synchronize: true` 自动建表。生产/测试环境建议关闭自动同步并使用迁移工具。

### 5. 环境配置文件

后端配置路径：`apps/server/src/config/`

- `dev.yml` 本地开发（默认 127.0.0.1 Postgres + Redis）。
- `test.yml` 指向云托管 Neon / Redis Cloud。

关键片段：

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

### 6. 前端环境变量示例 (`apps/admin`)

`.env.development`：

```env
VITE_APP_TITLE=Doing 管理后台
VITE_APP_BASE_API=/dev-api
```
代理在 `vite.config.js`：

```js
proxy: {
  [VITE_APP_BASE_API]: { target: 'http://localhost:8080', changeOrigin: true, rewrite: p => p.replace(new RegExp('^' + VITE_APP_BASE_API), '') }
}
```

### 7. 单应用启动

```bash
# 后端
pnpm run dev:server
# Admin 前端
pnpm run dev:admin
# Web 内容站
pnpm run dev:web
```

### 8. 并行开发

根目录可按需自建并行脚本（如使用 `concurrently`）。

---

## Docker 开发环境

文件：`.devcontainer/docker-compose.yml`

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

启动：

```bash
pnpm run docker:start
```

---

## 许可证（闭源/商用）

本项目为闭源（Proprietary）软件，保留所有权利：

- 未经授权，禁止复制、分发、公开传播、转授权、商用使用及去除/修改版权声明；
- 禁止对源代码进行反向工程、反编译或反汇编；
- 仅允许在获得授权的范围内用于内部评估或开发测试；
- 任何违反将可能依据适用法律（含但不限于著作权法、反不正当竞争法、刑法）追究法律责任。

如需获取商用授权或合作，请通过仓库 Issues 与仓库所有者联系。

—— Copyright © doing‑magic. All rights reserved.
