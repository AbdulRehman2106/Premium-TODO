# Missing Tools — Architecture Analysis

## Current Status
Core framework tools present, quality infrastructure tools missing

## Recommendation Type
Improvement

## Why Needed
No Python linter, no formatter, no frontend test runner, no E2E framework config, no pre-commit hooks

## Priority
Medium

## Recommended
1. Ruff (Python linter) — fast, replaces flake8/pylint
2. Prettier (formatter) — consistent code style
3. Vitest (frontend tests) — native TypeScript test runner
4. Playwright (E2E) — already has skill, no config
5. Husky + lint-staged (pre-commit hooks) — quality gates
6. @next/bundle-analyzer — bundle visualization

## Complexity
Low

## Estimated ROI
High — consistent code quality with minimal effort
