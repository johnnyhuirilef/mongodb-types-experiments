#!/usr/bin/env bash
# Installs each version in its own folder and measures autocomplete with tsserver.
set -euo pipefail
cd "$(dirname "$0")"

setup() {
  mkdir -p "work/$1"
  cp "$2" "work/$1/a.ts"
  (cd "work/$1" && echo '{"private":true}' > package.json &&
    npm install --ignore-scripts --no-audit --no-fund --silent typescript@5.9.3 @types/node@22 "${@:3}")
}

setup mongoose-6 mongoose.ts mongoose@6.13.15 &
setup mongoose-8 mongoose.ts mongoose@8.24.15 &
setup mongoose-9 mongoose.ts mongoose@9.14.1 &
setup code-lovers code-lovers.ts @code-lovers/mongo@0.11.2 mongodb@7 zod@4 &
wait

for round in 1 2 3 4; do
  for name in mongoose-6 mongoose-8 mongoose-9 code-lovers; do node ide.cjs "work/$name"; done
done | sort
