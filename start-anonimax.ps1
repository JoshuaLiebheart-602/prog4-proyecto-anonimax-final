$ErrorActionPreference = "Stop"

$exePath = [System.Diagnostics.Process]::GetCurrentProcess().MainModule.FileName
$root = $null
if ($exePath -and ($exePath -notmatch "powershell\.exe$|pwsh\.exe$")) {
    $root = Split-Path -Parent $exePath
} elseif ($MyInvocation.MyCommand.Path) {
    $root = Split-Path -Parent $MyInvocation.MyCommand.Path
}
if (-not $root) {
    $root = (Get-Location).Path
}

$backDir = Join-Path $root "backend"
$frontDir = Join-Path $root "frontend"

if (-not (Test-Path (Join-Path $backDir "node_modules"))) {
    Write-Host "Instalando dependencias del backend..." -ForegroundColor Yellow
    Push-Location $backDir
    npm install
    Pop-Location
}

if (-not (Test-Path (Join-Path $frontDir "node_modules"))) {
    Write-Host "Instalando dependencias del frontend..." -ForegroundColor Yellow
    Push-Location $frontDir
    npm install
    Pop-Location
}

Write-Host "Iniciando backend (puerto 3000)..." -ForegroundColor Cyan
$back = Start-Process -FilePath "npm.cmd" -ArgumentList "start" -WorkingDirectory $backDir -PassThru

Write-Host "Iniciando frontend (puerto 5173)..." -ForegroundColor Cyan
$front = Start-Process -FilePath "npm.cmd" -ArgumentList "run","dev","--","--host" -WorkingDirectory $frontDir -PassThru

try {
    for ($i = 0; $i -lt 30; $i++) {
        try {
            $resp = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing -TimeoutSec 1
            if ($resp.StatusCode -eq 200) {
                Start-Process "http://localhost:5173"
                break
            }
        } catch {
            Start-Sleep -Seconds 1
        }
    }
    Write-Host "AnonimaX activo en http://localhost:5173 (Presiona Ctrl+C para cerrar)" -ForegroundColor Green
    Wait-Process -Id $front.Id
} finally {
    if ($front -and !$front.HasExited) { Stop-Process -Id $front.Id -Force -ErrorAction SilentlyContinue }
    if ($back -and !$back.HasExited) { Stop-Process -Id $back.Id -Force -ErrorAction SilentlyContinue }
}