# auto-pull.ps1 — scheduled-sync entry point (Windows).
# Pulls the co-developer's commits + messages even when we haven't committed.
# Registered as a Scheduled Task (see setup-agent.sh: schtasks /create ... /sc minute /mo 5).
$ErrorActionPreference = 'SilentlyContinue'

$root   = 'D:\stuff\Dwell'
$gitDir = Join-Path $root '.git'
$log    = Join-Path $gitDir 'autosync.log'

# Locate Git's bash (used only to reuse the same auto-sync.sh as the hook).
$bash = 'C:\Program Files\Git\bin\bash.exe'
try {
  $gitExe = (Get-Command git -ErrorAction Stop).Source
  $gitRoot = Split-Path (Split-Path $gitExe)   # ...\cmd\git.exe -> ...\bin\bash.exe
  $candidate = Join-Path $gitRoot 'bin\bash.exe'
  if (Test-Path $candidate) { $bash = $candidate }
} catch {}

$stamp = Get-Date -Format 'yyyy-MM-dd HH:mm'
"[$stamp] -- scheduled sync --" | Add-Content -Path $log
& $bash -lc "cd /d/stuff/Dwell && sh scripts/auto-sync.sh" *>> $log
