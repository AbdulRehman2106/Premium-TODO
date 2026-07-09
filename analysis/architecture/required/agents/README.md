# Missing Agents — Architecture Analysis

## Current Status
38 agents exist but 3 duplicates, 3 legacy, missing role types

## Recommendation Type
Consolidation + New Addition

## Why Needed
Duplicate agents create invocation ambiguity. Missing deployment/monitoring agents slow infra work.

## Priority
Medium

## Recommended Actions
1. Archive: python-todo-builder, todo-cli-master-agent, todo-cli-tester
2. Merge: frontend-impl + frontend-implementation → keep one
3. Merge: fastapi-backend-implementer + backend-fastapi-impl → keep one
4. Merge: frontend-ux-architect + frontend-ux-designer → keep one
5. Add: deployment-devops-agent
6. Add: cost-optimization-agent

## Complexity
Low

## Estimated ROI
Medium — cleaner agent registry, fewer invocation errors
