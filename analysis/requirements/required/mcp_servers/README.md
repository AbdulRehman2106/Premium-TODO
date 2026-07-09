# MCP Server Configuration

## Current Status

Missing

## Recommendation Type

New Addition

## Why Needed

No MCP servers configured. This limits Claude Code's ability to interact directly with filesystem, database, GitHub, and browser for automated development workflows.

## Business Benefits

- Faster development with direct tool access
- Automated code review via GitHub MCP
- Direct database queries during development

## Technical Benefits

- Filesystem MCP enables direct file manipulation
- PostgreSQL MCP enables schema inspection
- GitHub MCP enables PR management from CLI
- Browser MCP enables visual testing

## Priority

High

## Recommended Servers

### 1. Filesystem MCP (Critical)
```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "C:/PROJECTS/TODO_WEBSITE"]
    }
  }
}
```

### 2. GitHub MCP (High)
```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "<token>"
      }
    }
  }
}
```

### 3. PostgreSQL MCP (Medium)
```json
{
  "mcpServers": {
    "postgres": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres", "postgresql://postgres:postgres@localhost:5432/neural_todo"]
    }
  }
}
```

## Complexity

Low

## Risks

- PostgreSQL MCP exposes database to AI — use read-only mode in production
- GitHub token requires proper permission scoping

## Alternatives

- N/A — MCP servers are complementary, not alternatives

## Estimated ROI

High — significantly improves Claude Code's development capabilities

## Confidence

High
