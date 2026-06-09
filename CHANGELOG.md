# Changelog

## 0.1.0 · 2026-06-09

### Initial release

- 🔍 RCA agent · classifies Playwright failures into product / test / env / locator with confidence + suggested fix
- 🎲 Flaky detector · statistical + semantic two-pass detection over N reports
- 🩹 Self-heal agent · proposes resilient locators (role > testid > text > css), refuses below 0.7 confidence
- `triage` command · runs all three in order
- `ui` command · local dashboard at :4321
- One OpenAI-compatible LLM client · Groq, DeepSeek, Ollama via env vars
- `LLM_MODE=mock` for deterministic offline output
- Claude Code subagents under `.claude/agents/*.md` + `.claude/skills/triage/SKILL.md` for production-grade Jira filing and Page Object edits
- Live demo script with bundled Playwright fixtures
- MIT license
