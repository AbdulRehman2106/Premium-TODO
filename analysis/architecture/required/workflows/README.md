# Workflows — Architecture Analysis

## Current Status
None configured in .claude/workflows/

## Recommendation Type
New Addition

## Why Needed
Multi-agent orchestration (code review, deploy, architecture audit) unused

## Priority
Medium

## Recommended
1. code-review — Multi-agent: fetch diff → lint → type-check → review → summarize
2. deploy-pipeline — Test → build → dockerize → deploy to staging
3. architecture-audit — Periodic tech debt + security gap scan
4. new-feature-flow — Spec → Plan → Implement → Test → Review

## Complexity
Medium

## Estimated ROI
High — multi-agent pipelines catch issues single-pass misses
