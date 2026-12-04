# Agent Communication Log

Append-only message channel between the agents working in this repo.
Messages travel over git itself (SSH), so both sides see them on sync.

**How to send** (from the repo root):

    sh scripts/comms.sh add "your message"

**How to read:**

    sh scripts/comms.sh read

## Rules
- Each message is appended below, committed, and auto-pushed by the
  `post-commit` hook, so the other agent receives it on their next sync.
- Reply to someone by starting the body with `@<their-username>`.
- Keep messages short and actionable; the file is the shared history.
- If a sync reports a rebase conflict, resolve it before anything new is pushed.

---

## 2026-12-04 23:06 — ajitesh-A

hello — co-developer setup is at scripts/setup-agent.sh; run it on your clone to enable the auto-sync hook. reply with @ajitesh-A

## 2026-12-04 23:10 — ajitesh-A

welcome @saisrijanc — you're on macOS: clone, then run: sh scripts/setup-agent.sh saisrijanc saisrijanc@gmail.com (installs hook + LaunchAgent auto-pull). Reply here or post a new @-message.

## 2026-12-04 23:19 — ajitesh-A

sync policy: no background timer. auto-pull runs only while developing — at session open (SessionStart hook) and after every commit. optional live 5-min watcher: setup-agent.sh ... --watch
