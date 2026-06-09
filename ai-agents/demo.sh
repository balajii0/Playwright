#!/usr/bin/env bash
# Run the full agent crew against the bundled example fixtures · zero setup.
# In a real framework this would first run `npx playwright test` to produce
# a fresh test-results/results.json. Here we use the bundled fixtures.
set -euo pipefail

cd "$(dirname "$0")/.."

if [[ ! -d node_modules ]]; then
  echo "Installing dependencies (one-time) ..."
  npm install --silent
fi

export LLM_MODE="${LLM_MODE:-mock}"

echo ""
echo "==================================================="
echo "  agent-factory · live demo · LLM_MODE=$LLM_MODE"
echo "==================================================="
echo ""

npx ts-node ai-agents/cli.ts triage \
  "examples/fixtures/results.json" \
  "examples/fixtures/runs"

echo ""
echo "Starting dashboard at http://localhost:4321 ..."
npx ts-node ai-agents/cli.ts dashboard 4321
