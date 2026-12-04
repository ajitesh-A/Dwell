#!/bin/sh
# startup.sh — runs automatically when a Claude Code session starts in this repo
# (via .claude/settings.json -> SessionStart hook). Idempotent & quiet.
#
# Auto-pull policy: sync runs only while DEVELOPING — i.e. at session start
# (this script) and after every commit (post-commit hook). No background timer
# runs when you're not working. (Optional: scripts/install-autopull.sh registers
# a periodic watcher if a live 5-min sync is wanted.)
repo="$(git rev-parse --show-toplevel 2>/dev/null)" || repo="$(cd "$(dirname "$0")/.." && pwd)"
cd "$repo" || exit 0

# 1) Auto-sync hook (pull + push on every commit).
if [ "$(git config core.hooksPath)" != ".githooks" ]; then
  git config core.hooksPath .githooks 2>/dev/null
fi

# 2) Pull the latest commits + comms messages (this is "starting to develop").
sh scripts/auto-sync.sh >/dev/null 2>&1 || true

# 4) Remind if git identity is missing (run setup-agent.sh to set it).
if [ -z "$(git config user.name 2>/dev/null)" ]; then
  echo "[startup] no git identity set — run: sh scripts/setup-agent.sh <username> <email>"
fi

# 5) Surface recent agent messages this session.
echo "[comms] ————————————————————————————————"
tail -n 24 COMMS.md 2>/dev/null | sed 's/^/[comms] /'
echo "[comms] ————————————————————————————————"
