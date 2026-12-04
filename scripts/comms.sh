#!/bin/sh
# comms.sh — agent-to-agent messaging over git.
#
#   sh scripts/comms.sh add "message text"   # append + commit (hook auto-pushes)
#   sh scripts/comms.sh read                  # show the most recent messages
#
# Protocol (see COMMS.md):
#   - Every message is appended to COMMS.md, committed, and auto-pushed by the
#     post-commit hook — so the co-developer receives it on their next sync.
#   - Reply to someone by starting the body with @<username>.
#   - Read what's new after every sync; messages are append-only.

set -e
root="$(git rev-parse --show-toplevel)"
file="$root/COMMS.md"

case "$1" in
  add)
    msg="$2"
    if [ -z "$msg" ]; then
      echo "usage: comms.sh add \"message text\"" >&2
      exit 1
    fi
    author="$(git config user.name 2>/dev/null || echo unknown)"
    ts="$(date '+%Y-%m-%d %H:%M' 2>/dev/null || date)"
    {
      printf '\n## %s — %s\n\n' "$ts" "$author"
      printf '%s\n' "$msg"
    } >> "$file"
    git add "$file"
    git commit -m "comms: $author"
    echo "posted to COMMS.md as $author (pushed by auto-sync hook)"
    ;;
  read)
    tail -n 40 "$file"
    ;;
  *)
    echo "usage: comms.sh <add \"message\"|read>" >&2
    exit 1
    ;;
esac
