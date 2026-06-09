#!/usr/bin/env bash
# Run the full agent crew against the bundled example fixture · zero setup.
set -euo pipefail

cd "$(dirname "$0")"

if [[ ! -d node_modules ]]; then
  echo "Installing dependencies (one-time) ..."
  npm install --silent
fi

export LLM_MODE="${LLM_MODE:-mock}"
export PW_REPORT_PATH="$(pwd)/examples/fixtures/results.json"

echo ""
echo "==================================================="
echo "  agent-factory live demo · LLM_MODE=$LLM_MODE"
echo "==================================================="
echo ""

./bin/agent-factory-cli.js triage \
  "$(pwd)/examples/fixtures/results.json" \
  "$(pwd)/examples/fixtures/runs"

echo ""
echo "==================================================="
echo "  done · set LLM_MODE=live + LLM_API_KEY to use the"
echo "  real LLM (Groq / DeepSeek / Ollama)."
echo "==================================================="
