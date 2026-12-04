#!/bin/sh
# install-autopull.sh — OPT-IN periodic auto-pull (every 5 min).
# The default behavior is to sync ONLY while developing (session start via the
# Claude Code SessionStart hook, and every commit via post-commit). Register a
# live background watcher only if you really want it:
#   sh scripts/install-autopull.sh
#   macOS   -> launchd LaunchAgent   |  Linux -> user crontab  |  Windows -> Scheduled Task
set -e
root="$(cd "$(dirname "$0")/.." && pwd)"

os="$(uname -s)"
case "$os" in
  Darwin)
    domain="com.dwell.autosync"
    plist="$HOME/Library/LaunchAgents/$domain.plist"
    mkdir -p "$(dirname "$plist")"
    cat > "$plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>$domain</string>
  <key>ProgramArguments</key>
  <array>
    <string>/bin/bash</string>
    <string>-lc</string>
    <string>cd '$root' &amp;&amp; sh scripts/auto-sync.sh &gt;&gt; '$root/.git/autosync.log' 2&gt;&amp;1</string>
  </array>
  <key>StartInterval</key>
  <integer>300</integer>
  <key>RunAtLoad</key>
  <true/>
  <key>StandardOutPath</key>
  <string>$root/.git/autosync.log</string>
  <key>StandardErrorPath</key>
  <string>$root/.git/autosync.log</string>
</dict>
</plist>
EOF
    launchctl unload "$plist" 2>/dev/null || true
    launchctl load "$plist" 2>/dev/null || launchctl bootstrap gui/$(id -u) "$plist" 2>/dev/null || true
    echo "macOS: LaunchAgent installed -> $plist  (runs every 5 min at login)"
    echo "  stop:   launchctl unload $plist"
    echo "  remove: launchctl unload $plist && rm $plist"
    ;;
  Linux)
    line="*/5 * * * * cd '$root' && sh scripts/auto-sync.sh >> '$root/.git/autosync.log' 2>&1"
    ( crontab -l 2>/dev/null | grep -v "scripts/auto-sync.sh"; echo "$line" ) | crontab -
    echo "Linux: cron entry installed (every 5 min). Remove with: crontab -e"
    ;;
  *)
    # Windows / MSYS / MinGW / CYGWIN
    schtasks /create /tn "Dwell-AutoSync" \
      /tr "powershell.exe -NoProfile -ExecutionPolicy Bypass -File \"$root\\scripts\\auto-pull.ps1\"" \
      /sc minute /mo 5 /f >/dev/null 2>&1 || \
      echo "Windows: could not register task automatically — run Task Scheduler (or use the schtasks command shown in setup-agent.sh)"
    echo "Windows: Scheduled Task 'Dwell-AutoSync' registered (every 5 min)"
    echo "  remove: schtasks /delete /tn \"Dwell-AutoSync\" /f"
    ;;
esac
