# MCP Servers — Architecture Analysis

## Current Status
None configured

## Recommendation Type
New Addition

## Why Needed
Claude operates without filesystem, GitHub, or database access — limits development velocity

## Priority
Medium

## Recommended
1. Filesystem MCP — direct file read/write
2. GitHub MCP — PRs, issues, code search
3. PostgreSQL MCP — schema exploration, query debugging
4. Web Search MCP — docs, packages, errors

## Complexity
Low

## Estimated ROI
High — faster development with direct tool access
