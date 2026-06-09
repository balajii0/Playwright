# 🏭 agent-factory-cli

> Three AI agents (RCA, Flaky Detector, Self-Healing Locator) for any Playwright framework.
> Pluggable LLM (Groq · DeepSeek · Ollama). Orchestrated by Claude Code in production.
> Built for [The Testing Academy](https://thetestingacademy.com) QA Masterclass.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node 18+](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![Companion guide](https://img.shields.io/badge/guide-Part%204-cc6633.svg)](https://qamasterclass.vercel.app/claudeCodeForQA-Part4)

---

## What it does

| Agent | Job |
|---|---|
| 🔍 **RCA**   | Classify every Playwright failure → `product / test / env / locator` with confidence + suggested fix. Files Jira bugs. |
| 🎲 **Flaky** | Diff N runs of the same commit. Find tests that pass-sometimes-fail-sometimes. Rank, name the cause, quarantine. |
| 🩹 **Heal**  | Read the real DOM. Propose a resilient locator (role > testid > text > css). Patch the Page Object. Refuses to guess. |

Glue: a `triage` command runs all three. A `ui` command serves a local dashboard at `:4321`.

---

## Install

```bash
npm i -g agent-factory-cli
```

Or run from source:

```bash
git clone https://github.com/PramodDutta/agent-factory-cli
cd agent-factory-cli && npm install
./bin/agent-factory-cli.js help
```

---

## Configure your LLM

The agents talk to any **OpenAI-compatible** endpoint. Pick a provider:

```bash
cp .env.example .env
```

Then edit `.env`:

```bash
# Groq · recommended free tier
LLM_MODE=live
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_API_KEY=gsk_xxx
LLM_MODEL=llama-3.3-70b-versatile

# Or DeepSeek
# LLM_BASE_URL=https://api.deepseek.com
# LLM_MODEL=deepseek-chat

# Or Ollama (fully local, no key)
# LLM_BASE_URL=http://localhost:11434/v1
# LLM_MODEL=qwen2.5-coder:7b
```

Set `LLM_MODE=mock` for offline deterministic output (great for tests and demos).

---

## Run

```bash
# 1. classify failures
agent-factory-cli rca ./test-results/results.json

# 2. detect flakes over N runs
agent-factory-cli flaky ./runs

# 3. self-heal a broken locator
agent-factory-cli heal --report ./test-results/results.json --apply --pom src/pages/cart.ts

# 4. run all three
agent-factory-cli triage ./test-results/results.json ./runs

# 5. open the dashboard
agent-factory-cli ui
# http://localhost:4321
```

---

## Live demo · zero setup

The repo ships with an example fixture so you can see the crew run **today**:

```bash
./live-demo.sh         # uses LLM_MODE=mock · works offline
```

Want real verdicts? Set `LLM_MODE=live` + provider keys, then re-run.

---

## Architecture · what's inside

```
agent-factory-cli/
├── cli.ts                       dispatch rca|flaky|heal|triage|ui
├── bin/agent-factory-cli.js     ts-node shim (pins TS_NODE_PROJECT)
├── core/
│   ├── llm.ts                   one OpenAI-compatible client + askJson()
│   ├── loader.ts                parse Playwright JSON + error-context.md
│   ├── types.ts                 shared types
│   └── log.ts                   tiny ANSI logger
├── agents/
│   ├── rca/      prompt.ts + rca.agent.ts
│   ├── flaky/    prompt.ts + flaky.agent.ts
│   └── heal/     prompt.ts + heal.agent.ts
├── examples/
│   ├── fixtures/results.json + error-context.md + runs/*.json
│   └── expected/rca.json
├── ui/
│   ├── index.html               dashboard
│   └── registry.json            agent metadata
├── .claude/                     production version · Claude Code subagents
│   ├── agents/{rca,flaky,heal}.md
│   └── skills/triage/SKILL.md
└── live-demo.sh
```

---

## Two paths · which to use

| Path | When | What it does |
|---|---|---|
| **CLI** (this package) | Local dev · CI · cron · anywhere you want a script | Prints verdicts. Drafts Jira payloads. Patches Page Objects. Stops at suggestions. |
| **Claude Code** (`.claude/`) | Production orchestration | Calls Atlassian MCP for real Jira filing (with JQL dedup). Edits the real Page Object. Re-runs the spec to verify. Files Slack notes. |

Same prompts. Same logic. The Claude Code variant adds the I/O side-effects.

---

## Companion masterclass

This repo is the practical companion to:
**Part 4 · Build the Automation + Agent Factory** — at
<https://qamasterclass.vercel.app/claudeCodeForQA-Part4>

It walks you through building everything from scratch · with the prompts to paste into Claude Code if you'd rather have it write the files for you.

The reference Playwright framework: <https://github.com/PramodDutta/AdvancePlaywrightFramework1x>

---

## Contributing

PRs welcome. Open an issue first for any change > 50 lines.

```bash
git clone https://github.com/PramodDutta/agent-factory-cli
cd agent-factory-cli && npm install
npm run typecheck
./live-demo.sh
```

---

## License

MIT · © Pramod Dutta · The Testing Academy.
