# Sets up the Ritual desktop app: installs Electron (first time only, needs internet once)
# and adds a "Ritual" shortcut to the Start menu. Run again any time; it is safe to repeat.
$ErrorActionPreference = "Stop"
$desktop = $PSScriptRoot
$root = Split-Path $desktop -Parent
$electron = Join-Path $desktop "node_modules\electron\dist\electron.exe"

if (-not (Test-Path $electron)) {
  Write-Host "Installing Electron (one-time download)..."
  Push-Location $desktop
  npm install --no-audit --no-fund
  Pop-Location
}

$startMenu = Join-Path $env:APPDATA "Microsoft\Windows\Start Menu\Programs"
$shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $startMenu "Ritual.lnk"))
$shortcut.TargetPath = $electron
$shortcut.Arguments = "`"$desktop`""
$shortcut.WorkingDirectory = $desktop
$shortcut.IconLocation = Join-Path $root "public\favicon.ico"
$shortcut.Description = "Ritual habit check-ins"
$shortcut.Save()
Write-Host "Done. Open Ritual from the Start menu."
