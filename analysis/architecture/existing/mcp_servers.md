# Architecture Analysis — MCP Servers

## Current
❌ None configured in .claude/settings.json

## Recommended

| MCP Server | Purpose | Priority |
|------------|---------|----------|
| Filesystem MCP | Direct file read/write without tools | Critical |
| GitHub MCP | PRs, issues, code search | High |
| PostgreSQL MCP | Schema exploration, query debugging | High |
| Web Search MCP | Look up docs, packages, errors | Medium |
