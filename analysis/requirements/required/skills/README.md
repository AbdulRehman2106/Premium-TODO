# Missing Skills

## Current Status

Partial

## Recommendation Type

New Addition + Improvement

## Why Needed

Skill library is comprehensive (64 skills) but missing critical infrastructure areas: database optimization, security audit, performance audit, testing automation, and deployment automation.

## Business Benefits

- Optimized database queries = faster page loads
- Regular security audits = fewer vulnerabilities
- Performance audits = better Core Web Vitals scores
- Automated testing = fewer regressions

## Technical Benefits

- Database indexing recommendations for slow queries
- Automated Lighthouse/Web Vitals performance checks
- CI-integrated test execution with coverage gates
- Docker/CI configuration best practices

## Priority

Medium

## Recommended New Skills

### 1. Database Optimization Skill
- PostgreSQL query tuning, indexing strategies, migration patterns
- Triggers: slow queries, schema changes, performance reviews

### 2. Security Audit Skill
- Dependency scanning (pip-audit, npm audit), SAST (Bandit, Semgrep)
- Triggers: pre-deploy, dependency updates, periodic audits

### 3. Performance Audit Skill (Frontend)
- Lighthouse CI, Web Vitals, React profiler, bundle analysis
- Triggers: before release, after major feature additions

### 4. Deployment Automation Skill
- GitHub Actions workflow patterns, Docker optimization, env management
- Triggers: setting up CI/CD, adding new environments

### 5. Mobile Testing Skill
- Expo/React Native testing patterns, Detox/Wix for E2E
- Triggers: mobile feature development

## Complexity

Low (create from existing patterns)

## Risks

- Skills overlap with existing agents — ensure clear scope
- Maintenance burden as patterns evolve

## Alternatives

- Use existing agents instead of skills for these domains
- Skill can reference external tools/agents

## Estimated ROI

Medium — fills specific knowledge gaps

## Confidence

High
