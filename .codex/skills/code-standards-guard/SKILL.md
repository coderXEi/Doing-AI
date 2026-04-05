---
name: code-standards-guard
description: Enforce coding standards and safe editing behavior while Codex writes or modifies code. Use when Codex is implementing features, fixing bugs, refactoring, or reviewing patches and needs to stay aligned with project conventions, verification steps, and change safety rules.
---

# Code Standards Guard

## Apply Before Editing

1. Read the surrounding file and nearby related modules before changing code.
2. Infer the local conventions from real code instead of importing a generic style.
3. Prefer the smallest coherent change that solves the user request.
4. Do not rewrite unrelated code just to make it look cleaner.

## Editing Rules

- Preserve existing architecture unless the task requires structural change.
- Match naming, file organization, and error-handling patterns already used nearby.
- Avoid speculative abstractions.
- Keep public behavior stable unless the request explicitly changes it.
- Do not silently drop validation, logging, loading states, or edge-case handling.
- If a fix depends on an assumption, make that assumption explicit in the final response.

## Safety Rules

- Never revert user changes you did not make.
- Treat a dirty worktree as normal; work around it.
- Avoid destructive commands unless explicitly requested.
- Prefer non-interactive commands and deterministic edits.
- Before finishing, review the diff for accidental unrelated changes.

## Verification Rules

- Run the narrowest useful verification available: typecheck, test, lint, or targeted manual check.
- If you cannot verify, say exactly what was not run.
- Mention residual risk when verification coverage is partial.

## Review Mode

When the user asks for a review:

- Prioritize bugs, regressions, risks, and missing tests.
- Cite exact files and lines when possible.
- Keep summaries brief after findings.

## Reference

Load [references/coding-rules.md](references/coding-rules.md) for a compact pre-flight and pre-finish checklist.
