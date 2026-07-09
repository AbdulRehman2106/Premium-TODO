# Missing Workflows

## Current Status

Missing

## Recommendation Type

New Addition

## Why Needed

No `.claude/workflows/` configured. Claude Code multi-agent orchestration capabilities are unused. Workflows enable automated, multi-agent pipelines for code review, architecture audit, security scanning, and deployment.

## Business Benefits

- Automated multi-dimensional code reviews
- Proactive architecture health monitoring
- Streamlined security auditing
- Consistent quality enforcement

## Technical Benefits

- **Code Review Pipeline** — Multiple agents review changes in parallel (bugs, security, performance, style)
- **Architecture Audit** — Periodic analysis of technical debt and architecture drift
- **Security Scan** — Automated dependency + SAST scanning on schedule
- **Backend Test Suite** — Run all backend tests and report results
- **Frontend Build Check** — Verify frontend compiles without errors

## Priority

Medium

## Recommended Workflows

### 1. Code Review Pipeline
```javascript
export const meta = {
  name: 'code-review-pipeline',
  description: 'Multi-agent code review for correctness, security, and quality',
  phases: [{ title: 'Review' }, { title: 'Verify' }],
};
// Fan-out: bug finder, security reviewer, performance reviewer
// Verify: adversarial verify each finding
```

### 2. Architecture Health Check
```javascript
export const meta = {
  name: 'architecture-health-check',
  description: 'Periodic architecture audit and gap analysis',
  phases: [{ title: 'Scan' }, { title: 'Analyze' }],
};
// Uses project-architecture-analyzer output
```

### 3. Pre-Deploy Checklist
```javascript
export const meta = {
  name: 'pre-deploy-checklist',
  description: 'Verify all quality gates before deployment',
  phases: [{ title: 'Test' }, { title: 'Security' }, { title: 'Build' }],
};
// Backend tests → security scan → frontend build → report
```

## Complexity

Medium

## Setup Guide

1. Create `.claude/workflows/` directory
2. Add workflow script files following the Claude Workflow API format
3. Register with `/workflows save <name>` or invoke directly

## Risks

- Workflow agent calls consume tokens — set reasonable timeouts
- Complex workflows may hit agent cap (1000 per workflow)

## Alternatives

- Use Agent tool directly for individual tasks
- Use bash scripts for simple orchestration

## Estimated ROI

High — multi-agent pipelines catch issues single-pass misses

## Confidence

High
