#!/bin/sh
# setup-agent.sh — one-time setup for a co-developer on a fresh clone.
#
#   sh scripts/setup-agent.sh "GitHubUsername" "you@example.com"
#
# Configures git identity and enables the auto-sync post-commit hook.
# Sync happens ONLY while developing (session start + every commit) — no
# background timer is registered. Pass `--watch` to also install a periodic
# 5-minute auto-pull for this platform:
#   sh scripts/setup-agent.sh "GitHubUsername" "you@example.com" --watch
set -e
cd "$(dirname "$0")/.."   # repo root

name="${1:-}"
email="${2:-}"
watch=0
[ "$3" = "--watch" ] && watch=1

[ -n "$name" ]  || name="${GIT_AUTHOR_NAME:-$(git config user.name 2>/dev/null || echo CO_DEVELOPER)}"
[ -n "$email" ] || email="${GIT_AUTHOR_EMAIL:-$(git config user.email 2>/dev/null || echo co@example.com)}"

echo "==> git identity:  $name <$email>"
git config user.name  "$name"
git config user.email "$email"

echo "==> Enabling auto-sync post-commit hook (pull + push on every commit)"
git config core.hooksPath .githooks
echo "    core.hooksPath => $(git config core.hooksPath)"

if [ "$watch" = "1" ]; then
  echo "==> Installing periodic 5-min auto-pull (--watch)"
  sh scripts/install-autopull.sh
else
  echo "==> No background auto-pull registered."
  echo "    Sync runs while developing: session start (Claude Code hook) + every commit."
  echo "    For a live 5-min watcher instead: re-run with  --watch"
fi

echo "==> Verify SSH:  ssh -T git@github.com"
echo "==> Say hi:      sh scripts/comms.sh add \"hello from $name\""
