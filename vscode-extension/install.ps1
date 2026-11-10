# Links this folder into VS Code's extensions directory. Run once, then reload VS Code.
$src = $PSScriptRoot
$dest = Join-Path $env:USERPROFILE ".vscode\extensions\local.habit-ping-preview-0.1.0"
if (Test-Path $dest) { Write-Host "Already installed at $dest"; exit 0 }
New-Item -ItemType Junction -Path $dest -Target $src | Out-Null
Write-Host "Installed. Reload VS Code (Ctrl+Shift+P > Developer: Reload Window)."
