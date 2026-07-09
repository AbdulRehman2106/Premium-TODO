# ADR 003: Google Gemini AI Integration

**Date:** 2026-06-26

## Context
Need AI-powered task assistance: natural language chat, task creation, analytics, and productivity insights.

## Decision
Use **Google Gemini** via the `google-genai` Python SDK with tool-calling (function calling).

## Key Design Decisions
- **Model fallback chain:** 6 models (gemini-2.0-flash → 2.5-pro) for resilience
- **Tool-calling:** AI can add/update/delete tasks via structured function calls, not just text responses
- **Session history:** Chat sessions stored in database with message history
- **Graceful degradation:** AI chat returns best-effort responses when API is unavailable (volatile mode)

## Consequences
- Requires `GEMINI_API_KEY` env var
- Model fallback adds latency under load (each model attempt blocks)
- No streaming support yet — responses delivered as complete blocks
- No usage/cost tracking implemented
