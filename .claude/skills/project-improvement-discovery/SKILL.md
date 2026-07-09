---
name: project-improvement-discovery
description: "Identify improvements in an existing project — not missing features/tools, only improvements to existing components. Scans code, architecture, frontend, backend, database, APIs, tests, CI/CD, security, documentation. Outputs improvements/ folder with per-category READMEs.\\n\\n<example>\\nContext: User wants to find code quality issues.\\nuser: \"Find all the problems in our codebase\"\\nassistant: \"I'll use the project-improvement-discovery skill to audit your codebase for improvements.\"\\n<Skill tool invocation to invoke project-improvement-discovery>\\n</example>\\n\\n<example>\\nContext: User wants performance optimization ideas.\\nuser: \"Our app needs optimization before launch\"\\nassistant: \"Let me use the project-improvement-discovery skill to find performance bottlenecks.\"\\n<Skill tool invocation to invoke project-improvement-discovery>\\n</example>"
---

# Project Improvement Discovery Skill

## Purpose

Identify improvements in an existing project.

Not missing features.

Not missing tools.

Only improvements.

---

## Scan

Analyze:

* Code
* Architecture
* Frontend
* Backend
* Database
* APIs
* Tests
* CI/CD
* Security
* Documentation

---

## Improvement Categories

### Architecture

Review:

* Modularity
* Separation of Concerns
* Dependency Management
* Layer Structure

---

### Frontend

Review:

* Responsiveness
* Accessibility
* UX
* Performance
* Component Structure

---

### Backend

Review:

* API Design
* Error Handling
* Logging
* Validation
* Business Logic

---

### Database

Review:

* Indexing
* Query Performance
* Normalization
* Relationships

---

### Security

Review:

* Authentication
* Authorization
* Input Validation
* Secret Management
* Dependency Vulnerabilities

---

### Testing

Review:

* Coverage
* Unit Tests
* Integration Tests
* E2E Tests

---

### Performance

Review:

* Build Size
* API Latency
* Database Queries
* Memory Usage

---

### Documentation

Review:

* Setup Guide
* API Docs
* Architecture Docs
* Deployment Docs

---

## Output

Create:

```
analysis/improvements/improvements/
```

Only for areas needing improvement.

Do not create improvement folders if no meaningful improvement exists.

---

## README Requirements

Every README.md must contain:

* Current State
* Problem
* Impact
* Recommendation
* Implementation Steps
* Effort Estimate
* Priority
* Benefits
* Risks
* Confidence Score

---

## Final Summary

Generate:

* Total Improvements Found
* Critical Improvements
* High Priority Improvements
* Quick Wins
* Long-Term Improvements
* Overall Improvement Potential Score
