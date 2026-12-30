#!/usr/bin/env bash
# Asks every model every prompt and saves the answers in ai/new-answers.
# Needs Claude Code. Each call uses your account.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
runs="${1:-10}"
mkdir -p "$here/new-answers"
export here
empty="$(mktemp -d)"; export empty

ask() {
  IFS=: read -r model prompt run <<< "$1"
  cd "$empty"
  claude -p --model "$model" --safe-mode --no-session-persistence --tools "" \
    --system-prompt "You are a helpful coding assistant." \
    < "$here"/prompts/"$prompt"-*.txt > "$here/new-answers/$model-$prompt-$run.md"
}
export -f ask

for model in haiku sonnet opus; do
  for prompt in p1 p2 p3 p4; do
    for run in $(seq 1 "$runs"); do echo "$model:$prompt:$run"; done
  done
done | xargs -P 8 -I{} bash -c 'ask "$1"' _ {}
