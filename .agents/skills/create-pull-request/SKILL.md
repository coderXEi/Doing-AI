---
name: create-pull-request
description: Create branches, run pre-submit checks, and submit Pull Requests via gh CLI for the doing-ai monorepo. Use when the user wants to create a PR, submit changes, push code, or asks for help with the PR workflow. Judge by intent rather than fixed phrases.
---

# Create Pull Request Workflow

## 目标

一、基于当前分支相对基线分支的**全部改动**生成 PR，不只看最后一个 commit。

二、严格使用仓库自带模板 `.github/PULL_REQUEST_TEMPLATE.md`，不自行发明 PR 结构。

三、PR 标题必须以 **emoji + type** 开头，遵循本文档约定格式。

四、真正执行 `gh pr create` 之前，必须先把 `base`、`title`、`body` 给用户确认，确认后才能创建。

> 类型判断规则、标题示例、Description 写法见 `references/template-notes-and-examples.md`。

---

## 基本规则

### 按意图触发，不按短语触发

只要能判断用户是在请求创建 PR，或为创建 PR 做准备，就应使用本 skill。
即使表达很短、很口语，只要不是在单纯讨论 PR 概念，也应进入本工作流。

### 必须以仓库模板为准

始终读取 `.github/PULL_REQUEST_TEMPLATE.md`，不要凭记忆手写 section。
可以删掉模板中的注释和说明性占位文本，但保留所有 section 标题。

### 先给草稿，后创建 PR

无论用户是否说"直接帮我创建 PR"，都要先完成：

1. 生成 `base`、`title`、`body` 草稿
2. 明确告知用户：这是准备提交的 PR 内容
3. 让用户确认是否继续，或先修改
4. **只有用户明确确认后**，才能真正执行 `gh pr create`

---

## 执行步骤

### Step 1：检查环境

并行执行以下命令：

```bash
git status --short
git branch --show-current
git remote -v
gh auth status
```

若 `gh` 不可用、未登录、或当前分支不适合提 PR，先说明问题，不继续。

### Step 2：确定基线分支

按以下顺序判断，不要默认就用 `main`：

1. 用户明确指定的 base → 直接使用
2. 结合 Git 信息推断：
   ```bash
   git branch -vv                              # 查看 tracking
   git reflog show --date=local HEAD | head -20  # 查看切出来源
   git remote show origin                      # 查看默认分支
   ```
3. `feat/` 分支 → 优先找 `feature` 或远端同名分支，其次回退 `main`
4. 其他类型 → `main`（回退顺序：`main` → `master`）

> 推断结果不够确定时，在草稿中标注"推断值"，让用户确认。

### Step 3：收集本分支全部改动

```bash
git log --oneline <base>..HEAD          # 查看所有 commit
git diff --stat <base>...HEAD           # 改动文件统计
git diff <base>...HEAD                  # 完整 diff
```

归纳时覆盖该分支会进入 PR 的**全部提交**，不要只看最后一次。

### Step 4：判断 PR 类型

根据"主目的"判断，优先顺序如下：

| 优先级 | 判断条件 | 推荐 type |
|--------|---------|-----------|
| 1 | CI、workflow、脚本、发布流程 | `ci` / `chore` |
| 2 | 新增功能、新 API、新组件 | `feat` |
| 3 | 组件缺陷修复、行为异常、样式问题 | `fix` |
| 4 | 文档、注释、README | `docs` |
| 5 | 重构（不改变行为） | `refactor` |
| 6 | 性能优化 | `perf` |
| 7 | 测试用例 | `test` |
| 8 | 构建、依赖变更 | `build` |
| 9 | 格式化、无逻辑变更 | `style` |
| 10 | 回退上次变更 | `revert` |
| 11 | TypeScript 类型定义 | `types` |

> 详细判断示例见 `references/template-notes-and-examples.md`。

### Step 5：生成 PR 标题

**格式**（必须包含 emoji，header ≤ 150 字符）：

```
<emoji> <type>[(<scope>)]: <subject>
```

| emoji | type |
|-------|------|
| ✨ | feat |
| 🐛 | fix |
| 📝 | docs |
| 💄 | style |
| ♻️ | refactor |
| ⚡️ | perf |
| ✅ | test |
| 👷 | build |
| 🤖 | ci |
| 🐳 | chore |
| 🔙 | revert |
| 📚 | types |

- `scope` 可选，改动集中于单个 app 或模块时加（如 `server`、`web`、`admin`）
- PR 正文语言随用户习惯（中文/英文均可），**标题固定英文**

> 标题示例见 `references/template-notes-and-examples.md`。

### Step 6：运行预检查

根据改动范围选择对应命令，**全局检查始终优先**：

| 范围 | 命令 | 说明 |
|------|------|------|
| **全局（推荐）** | `pnpm run lint` | ESLint + 全 app tsc，一步完成 |
| server 单独 | `pnpm -C apps/server tsc` | NestJS 类型检查 |
| server 单独 | `pnpm -C apps/server test` | Jest 单元测试 |
| server e2e | `pnpm run e2e:server` | 需先运行 `pnpm run docker:start` |
| web 单独 | `pnpm -C apps/web tsc` | Next.js 类型检查 |
| admin 单独 | `pnpm -C apps/admin build:prod` | Vite 构建含类型检查（admin 无独立 tsc 脚本） |

**注意：**
- `apps/admin` 没有 `tsc` 脚本，类型验证通过 `build:prod` 完成
- e2e 测试需要 Docker 服务：`pnpm run docker:start`
- 只改文档/配置/CI 文件时，`pnpm run lint` 即可，无需跑测试

检查失败时显示错误信息，询问是否需要帮助修复，修复后重新运行。

### Step 7：确保代码已提交并推送

```bash
git status --porcelain   # 检查是否有未提交的更改
```

有未提交更改时，先询问用户是否需要帮助创建 commit，再推送：

```bash
git push -u origin HEAD
```

### Step 8：生成 PR 草稿并请求确认

读取 `.github/PULL_REQUEST_TEMPLATE.md`，填写后输出：

- `Base branch`
- `PR title`
- `PR body`（已填写，注释已删除）
- 需要用户补充或确认的项

明确询问：直接创建 PR，还是先修改？**没有确认前不执行 `gh pr create`。**

### Step 9：创建 PR

用户确认后执行：

```bash
gh pr create \
  --base <base> \
  --title "<emoji> <type>[(<scope>)]: <subject>" \
  --body "$(cat <<'EOF'
#### 💻 Change Type

- [x] <emoji> <type>

#### 🔗 Related Issue

<issue-link or N/A>

#### 🔀 Description of Change

| Language   | Change |
| ---------- | ------ |
| 🇺🇸 English | <english-description> |
| 🇨🇳 Chinese | <chinese-description> |

#### 🧪 How to Test

- [x] Tested locally
- [ ] Added/updated tests
- [ ] No tests needed

<test-steps>

#### 📸 Screenshots / Videos

| Before | After |
| ------ | ----- |
| ...    | ...   |

#### 📝 Additional Information

<additional-info or N/A>
EOF
)"
```

> **注意**：`🇺🇸 English` 和 `🇨🇳 Chinese` 字段不能为空（CI 会校验）。

创建成功后返回 PR 链接。

---

## Troubleshooting

| 问题 | 解决方法 |
|------|---------|
| `gh` 未安装 | `brew install gh` |
| 未登录 | `gh auth login` |
| 分支未推送 | `git push -u origin HEAD` |
| 分支已有 PR | `gh pr view` 查看现有 PR |
| 远程分支不存在 | `git fetch --all && git branch -r` |
