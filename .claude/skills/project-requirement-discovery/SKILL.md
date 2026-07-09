---
name: project-requirement-discovery
description: "Discover missing, incomplete, outdated, and high-value project requirements. Scans source code, configs, infrastructure, dependencies, docs, CI/CD, and tests to inventory existing components (agents, skills, MCP servers, tools, APIs, workflows, integrations, security, monitoring) and classify them. Outputs `required/` folder with per-component READMEs containing status, recommendation, priority, complexity, ROI, and confidence scores.\\n\\n<example>\\nContext: User wants to find what's missing from their project setup.\\nuser: \"What requirements are we missing for production readiness?\"\\nassistant: \"I'll use the project-requirement-discovery skill to scan the project and find gaps.\"\\n<Skill tool invocation to invoke project-requirement-discovery>\\n</example>\\n\\n<example>\\nContext: User wants a complete inventory of existing agents, skills, and tools.\\nuser: \"What agents and skills do we currently have configured?\"\\nassistant: \"Let me use the project-requirement-discovery skill to inventory all existing components.\"\\n<Skill tool invocation to invoke project-requirement-discovery>\\n</example>\\n\\n<example>\\nContext: User wants improvement recommendations for the project.\\nuser: \"What high-ROI improvements should we make to our setup?\"\\nassistant: \"I'll use the project-requirement-discovery skill to analyze and recommend improvements.\"\\n<Skill tool invocation to invoke project-requirement-discovery>\\n</example>"
---

# Project Requirement Discovery Skill

## Purpose

Discover missing, incomplete, outdated, and high-value project requirements.

---

## Workflow

### Step 1 - Scan Project

Analyze:

* Source Code
* Config Files
* Infrastructure
* Dependencies
* Documentation
* CI/CD
* Tests

---

### Step 2 - Detect Existing Components

Create inventory of:

* Agents
* Skills
* MCP Servers
* Tools
* APIs
* Workflows
* Integrations
* Security Controls
* Monitoring Systems

---

### Step 3 - Classify

For every component:

Status:

* Existing
* Partial
* Missing
* Outdated

Recommendation Type:

* None
* Improvement
* Replacement
* New Addition

---

### Step 4 - Discover Missing Requirements

Evaluate need for:

## Agents

Examples:

* Architecture Agent
* Security Agent
* Code Review Agent
* Testing Agent
* Documentation Agent
* Deployment Agent
* Monitoring Agent
* Refactoring Agent

---

## Skills

Examples:

* API Design
* Database Optimization
* Security Audit
* Accessibility Audit
* UI Audit
* Performance Audit
* Testing Automation

---

## MCP Servers

Examples:

* GitHub MCP
* Filesystem MCP
* PostgreSQL MCP
* Docker MCP
* Browser MCP
* Slack MCP
* Vercel MCP

---

## Tools

Examples:

* ESLint
* Ruff
* Prettier
* SonarQube
* Playwright
* Pytest
* Vitest

---

## Documentation

Examples:

* Setup Guide
* Architecture Guide
* API Guide
* Deployment Guide
* Troubleshooting Guide

---

## Security

Examples:

* Secrets Management
* Dependency Scanning
* SAST
* DAST
* Audit Logging

---

## Monitoring

Examples:

* Error Tracking
* Metrics
* Health Checks
* Alerting

---

## Deployment

Examples:

* Docker
* CI/CD
* Rollback Strategy
* Infrastructure as Code

---

## Output Rules

Create:

```
analysis/requirements/required/
```

Only include:

* Missing Components
* Incomplete Components
* High ROI Improvements

Do not include:

* Fully Implemented Components

---

## README Requirements

Each README must include:

* Current Status
* Recommendation Type
* Reason
* Benefits
* Priority
* Complexity
* Setup Guide
* Risks
* Alternatives
* ROI
* Confidence Score

---

## Final Summary

Generate:

* Existing Components Count
* Missing Components Count
* Improvement Opportunities Count
* Duplicate Recommendations Removed
* Overall Architecture Health Score
