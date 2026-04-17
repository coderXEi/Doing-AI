# PR Template Notes & Examples

> 本文件是 `create-pull-request` skill 的参考附录。
> 主流程见 `../SKILL.md`。

---

## 一、PR 类型判断详解

### 判断原则

以"用户感知的主结果"为准，不被单个文件或单个 commit 干扰。
若一条分支包含多类小改动，提炼一个更高层概括。

### 判断示例

| 场景 | 判断 | 理由 |
|------|------|------|
| 新增 AI 对话流式响应 | `feat` | 新增可见能力 |
| 修复 auth token 刷新竞态 | `fix` | 行为异常修复 |
| 升级 Element Plus 版本 | `chore` | 依赖维护，无新能力 |
| 修改 README / API 说明 | `docs` | 仅文档变更 |
| 调整 GitHub Actions workflow | `ci` | CI 流程变更 |
| 提取公共函数，不改行为 | `refactor` | 结构优化 |
| 优化查询减少数据库压力 | `perf` | 性能改进 |
| 追加单测覆盖率 | `test` | 仅测试文件 |
| 修改 Prettier/ESLint 配置 | `style` / `chore` | 格式规则调整 |
| 回退上次错误发布 | `revert` | 明确回退 |
| 补全 TypeScript 类型声明 | `types` | 仅类型文件 |

---

## 二、分支命名规范

```
<type>/<brief-description>
```

- `type`：见上方类型表
- `description`：小写字母，用连字符分隔，简短有描述性

### 示例

```bash
feat/ai-streaming-response
fix/auth-token-refresh-race
docs/update-server-api-reference
refactor/simplify-upload-module
chore/upgrade-element-plus-2.9
ci/add-e2e-server-workflow
perf/optimize-postgres-query
```

---

## 三、PR 标题示例

格式：`<emoji> <type>[(<scope>)]: <english subject>`

### 带 scope（改动集中于单个 app/模块）

```
✨ feat(server): add streaming response for AI chat module
🐛 fix(web): prevent duplicate block insertion in editor
📝 docs(server): update JWT configuration guide
♻️ refactor(admin): simplify form validation logic
🐳 chore(deps): upgrade pnpm to 10.28.2
🤖 ci: add server e2e test workflow on PR to main
⚡️ perf(server): optimize pgvector similarity search query
✅ test(server): add coverage for auth token refresh
```

### 不带 scope（跨 app 或全仓库改动）

```
🐳 chore: centralize agent skills to .agents/ with symlinks
📝 docs: rewrite AGENTS.md with structured setup guide
♻️ refactor: migrate shared hooks to packages/hooks
🔙 revert: revert "feat(ai): experimental tool calling"
```

---

## 四、Description of Change 写法

### 写法要求

- 先写"解决了什么问题"或"背景是什么"
- 再写"采用了什么方案"
- 若有 API / 交互 / 视觉变化，明确点出用户可感知的差异
- 不要写逐文件流水账

### 英文示例

```
Fixed a race condition in the JWT token refresh logic where concurrent
requests could receive an expired token. Added a in-memory lock to ensure
only one refresh request runs at a time; other requests wait and reuse the
refreshed token.
```

### 中文示例

```
修复了 JWT token 刷新时的竞态条件：并发请求可能同时收到过期 token。
方案是增加内存锁，保证同一时刻只有一个刷新请求执行，其他请求等待并复用刷新结果。
```

---

## 五、无需实质 Description 的场景

以下情况在 Description 中保留 section，但使用简洁占位即可：

| 场景 | 占位文案 |
|------|---------|
| 纯文档/注释修改 | `Documentation update only. No behavior change.` |
| CI/workflow 调整 | `CI configuration change only. No application code affected.` |
| 依赖升级（无 breaking） | `Dependency upgrade only. No API or behavior change.` |
| 格式化/lint 修复 | `Code formatting only. No logic change.` |

---

## 六、How to Test 写法示例

### 全局（任何改动都适用）

```
1. pnpm run lint          # ESLint + 全 app tsc
```

### server（NestJS）

```
1. pnpm run docker:start                   # 启动 Postgres + Redis
2. pnpm -C apps/server tsc                 # 类型检查
3. pnpm -C apps/server test                # Jest 单元测试
4. pnpm run e2e:server                     # E2E 测试（需 Docker）
```

> 单个用例：`pnpm -C apps/server test -- --testNamePattern="<test name>"`

### web（Next.js）

```
1. pnpm -C apps/web tsc                    # 类型检查
2. pnpm run dev:web                        # 启动 http://localhost:3001
3. 访问并验证 <功能描述>
```

### admin（Vue 3 + Vite）

```
1. pnpm -C apps/admin build:prod           # 类型检查 + 构建验证（admin 无独立 tsc 脚本）
2. pnpm run dev:admin                      # 启动 http://localhost:8888
3. 访问并验证 <功能描述>
```

### 纯配置 / 文档 / CI 变更

```
- [x] No tests needed
pnpm run lint 验证通过（exit 0）。
```

---

## 七、PR 校验规则速查

本仓库 CI 会校验以下内容，创建 PR 前必须满足：

| 校验项 | 要求 |
|--------|------|
| 标题格式 | 必须以 emoji + type 开头，如 `✨ feat:` |
| 标题长度 | ≤ 150 字符 |
| `🇺🇸 English` 字段 | 不能为空 |
| `🇨🇳 Chinese` 字段 | 不能为空 |
| base 分支 | 通常为 `main`；`feat/` 分支优先找 `feature` 主线 |
