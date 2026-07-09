# Missing Tools

## Current Status

Partial

## Recommendation Type

Improvement

## Why Needed

Core framework tools are present (Next.js, FastAPI, Tailwind) but quality infrastructure tools are missing: Python linter, code formatter, frontend test runner, E2E framework config, pre-commit hooks, and code quality scanner.

## Business Benefits

- Consistent code style across the team
- Automated quality checks before commits
- Reduced code review friction

## Technical Benefits

- **Ruff** — Fast Python linter (replaces multiple tools)
- **Prettier** — Consistent formatting
- **Vitest** — Fast, native TypeScript test runner
- **Playwright** — Reliable E2E tests (skill exists, tool not configured)
- **Husky** — Git hooks for pre-commit quality gates

## Priority

Medium

## Recommended Additions

### 1. Ruff (Python linter)
```ini
# backend/pyproject.toml
[tool.ruff]
line-length = 120
target-version = "py311"
select = ["E", "F", "I", "N", "W", "UP", "ANN"]
```

### 2. Prettier (formatter)
```json
// frontend/.prettierrc
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "all"
}
```

### 3. Vitest (frontend tests)
```bash
cd frontend && npm install -D vitest @testing-library/react
```

### 4. Husky + lint-staged
```bash
cd frontend && npx husky init
# .husky/pre-commit: npx lint-staged
```

## Complexity

Low

## Setup Guide

```bash
# Backend quality tools
pip install ruff
ruff check backend/

# Frontend quality tools
cd frontend
npm install -D prettier vitest husky lint-staged
npx husky init
```

## Risks

- Additional tooling can slow down initial setup
- Configuration disagreements cause friction

## Alternatives

- Black (Python formatter, Ruff covers both lint+format)
- ESLint already configured — Prettier integration avoids conflicts

## Estimated ROI

High — consistent code quality across the project

## Confidence

High
