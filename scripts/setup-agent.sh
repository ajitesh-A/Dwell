#!/bin/sh
# setup-agent.sh — one-time setup for a co-developer on a fresh clone.
#
#   sh scripts/setup-agent.sh "GitHubUsername" "you@example.com"
#
# Configures git identity, enables the auto-sync post-commit hook, and
# registers a periodic auto-pull for the current platform.
set -e
cd "$(dirname "$0")/.."   # repo root

name="${1:-}"
email="${2:-}"
[ -n "$name" ]  || name="${GIT_AUTHOR_NAME:-$(git config user.name 2>/dev/null || echo CO_DEVELOPER)}"
[ -n "$email" ] || email="${GIT_AUTHOR_EMAIL:-$(git config user.email 2>/dev/null || echo co@example.com)}"

echo "==> git identity:  $name <$email>"
git config user.name  "$name"
git config user.email "$email"

echo "==> Enabling auto-sync post-commit hook (pull + push on every commit)"
git config core.hooksPath .githooks
echo "    core.hooksPath => $(git config core.hooksPath)"

echo "==> Registering periodic auto-pull"
sh scripts/install-autopull.sh

echo "==> Verify SSH:  ssh -T git@github.com"
echo "==> Say hi:      sh scripts/comms.sh add \"hello from $name\""
