#!/bin/sh
# auto-sync.sh — pull incoming changes, then push our commits.
# Shared by:
#   .githooks/post-commit  (runs after every local commit)
#   scripts/auto-pull.ps1  (runs on a schedule to receive remote changes)
# Safe to run any time: exits silently if another sync is already running.

# Guard: prevent recursion when a rebase re-creates commits.
if [ -n "$AUTOSYNC_RUNNING" ]; then exit 0; fi
export AUTOSYNC_RUNNING=1

# Guard: single-flight lock, with stale-lock recovery (5 min).
lock="$(git rev-parse --git-dir 2>/dev/null)/autosync.lock"
if [ -d "$lock" ]; then
  if [ -f "$lock/ts" ]; then
    now=$(date +%s 2>/dev/null || echo 0)
    ts=$(cat "$lock/ts" 2>/dev/null || echo 0)
    if [ -n "$now" ] && [ -n "$ts" ] && [ $((now - ts)) -lt 300 ] 2>/dev/null; then
      exit 0
    fi
    rmdir "$lock" 2>/dev/null || rm -rf "$lock" 2>/dev/null
  else
    exit 0
  fi
fi
mkdir "$lock" 2>/dev/null || exit 0
date +%s > "$lock/ts" 2>/dev/null
trap 'rm -rf "$lock" 2>/dev/null' EXIT HUP INT TERM

branch="$(git symbolic-ref --short -q HEAD)" || exit 0
[ -n "$branch" ] || exit 0

# 1) Fetch remote refs (never errors off an unreachable ref).
git fetch origin 2>/dev/null

# 2) If the remote has our branch, rebase our new commits on top of it.
#    Rebasing rewrites local commits AFTER them being published elsewhere is
#    only done local-first, so the co-developer must also pull --rebase.
if git rev-parse --verify -q "refs/remotes/origin/$branch" >/dev/null 2>&1; then
  git pull --rebase --autostash origin "$branch" || \
    echo "[autosync] pull/rebase CONFLICT on $branch — resolve manually, changes were NOT pushed"
fi

# 3) Push our commits (empties the queue; fine to call even up-to-date).
git push origin "HEAD:$branch" 2>&1 | sed 's/^/[autosync] /'
