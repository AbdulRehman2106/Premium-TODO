# Missing Agents

## Current Status

Partial

## Recommendation Type

New Addition

## Why Needed

Agent inventory is strong (38 agents) but missing critical infrastructure agents: Security, Deployment, Monitoring, and Code Review specialization. Domain agents BACKEND-AI and DATABASE-AI reference wrong stacks (Express/MongoDB instead of FastAPI/PostgreSQL).

## Business Benefits

- Automated security scanning during development
- Streamlined deployment pipeline
- Proactive production monitoring

## Technical Benefits

- Dedicated security agent for vulnerability detection
- Deployment agent for CI/CD orchestration
- Monitoring agent for error analysis and alerting

## Priority

High

## Recommended New Agents

### 1. Security Scanner Agent
- **Purpose:** Automated vulnerability scanning, dependency auditing, SAST integration
- **Triggers:** `/security-scan`, dependency changes, pre-deploy
- **Complexity:** Medium

### 2. Deployment Pipeline Agent
- **Purpose:** CI/CD orchestration, Docker build/test/deploy, environment management
- **Triggers:** `/deploy`, git push, merge to main
- **Complexity:** Medium

### 3. Monitoring & Alerting Agent
- **Purpose:** Error analysis, performance regression detection, health check monitoring
- **Triggers:** Error threshold breach, deploy verification, periodic health check
- **Complexity:** Low

### 4. BACKEND-AI Update
- **Current:** References Express/Prisma patterns
- **Required:** Update to FastAPI/SQLModel patterns matching actual stack
- **Complexity:** Low

### 5. DATABASE-AI Update
- **Current:** References MongoDB/Prisma
- **Required:** Update to PostgreSQL/SQLModel patterns
- **Complexity:** Low

## Complexity

Low-Medium

## Setup Guide

Copy existing agent format from `.claude/agents/` and adapt for each new agent with:
- Frontmatter (name, description, model)
- Domain-specific instructions
- Tool access configuration

## Risks

- Agent proliferation without maintenance — review quarterly
- Overlap with existing agents — ensure clear boundaries

## Alternatives

- Extend existing agents rather than creating new ones
- Use skill-based approach instead of agent-based

## Estimated ROI

High — specialized agents accelerate repetitive security/deployment tasks

## Confidence

High
