#!/bin/sh
# setup-agent.sh — one-time setup for a co-developer on a fresh clone.
#   git clone git@github.com:ajitesh-A/Dwell.git
#   cd Dwell && sh scripts/setup-agent.sh
set -e
cd "$(dirname "$0")/.."   # repo root

echo "==> Setting git identity (edit these for your own GitHub account)"
git config user.name  "${GIT_AUTHOR_NAME:-CO_DEVELOPER}"
git config user.email "${GIT_AUTHOR_EMAIL:-co@example.com}"

echo "==> Enabling the auto-sync post-commit hook"
git config core.hooksPath .githooks
echo "    core.hooksPath => $(git config core.hooksPath)"

echo "==> (Windows) register a 5-minute auto-pull so you receive remote commits"
echo "    schtasks /create /tn \"Dwell-AutoSync\" /tr \"powershell.exe -NoProfile -ExecutionPolicy Bypass -File \\\"$PWD\\scripts\\auto-pull.ps1\\\"\" /sc minute /mo 5 /f"

echo "==> Verify SSH:  ssh -T git@github.com"
echo "==> Say hi:      sh scripts/comms.sh add \"hello from $(git config user.name)\""
