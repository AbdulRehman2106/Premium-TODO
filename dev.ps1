# TODO Website - Full-Stack Dev Launcher
$fd = Join-Path $PSScriptRoot "frontend"
$bd = Join-Path $PSScriptRoot "backend"

Write-Host "[TODO] Starting Neural Workspace..." -ForegroundColor Cyan

# Kill existing on ports
foreach ($port in @(3000, 8000)) {
    $lines = netstat -ano | Select-String ":$port" | Select-String "LISTEN"
    foreach ($line in $lines) { $procId = ($line -split '\s+')[-1]; if ($procId -and $procId -ne "0") { Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue; Write-Host " Freed port $port" -ForegroundColor Yellow } }
}

Start-Sleep -Seconds 1

Write-Host " Starting Backend (FastAPI)..." -ForegroundColor Green
$env:TEMP_BACKEND_LOG = Join-Path $env:TEMP "backend-dev.log"
Start-Process -NoNewWindow -FilePath "python" -ArgumentList "-m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload" -WorkingDirectory $bd -RedirectStandardOutput (Join-Path $env:TEMP "be-out.log") -RedirectStandardError (Join-Path $env:TEMP "be-err.log")

Write-Host " Starting Frontend (Next.js)..." -ForegroundColor Green
Start-Process -NoNewWindow -FilePath "node" -ArgumentList "node_modules\next\dist\bin\next dev --port 3000" -WorkingDirectory $fd -RedirectStandardOutput (Join-Path $env:TEMP "fe-out.log") -RedirectStandardError (Join-Path $env:TEMP "fe-err.log")

Start-Sleep -Seconds 5

$bok = $false; $fok = $false
try { $bok = (Invoke-WebRequest -Uri "http://localhost:8000" -TimeoutSec 3 -UseBasicParsing).StatusCode -eq 200 } catch {}
try { $fok = (Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 3 -UseBasicParsing).StatusCode -eq 200 } catch {}

Write-Host ""
if ($bok) { Write-Host " [OK] Backend  -> http://localhost:8000" -ForegroundColor Green } else { Write-Host " [FAIL] Backend" -ForegroundColor Red }
if ($fok) { Write-Host " [OK] Frontend -> http://localhost:3000" -ForegroundColor Green } else { Write-Host " [FAIL] Frontend" -ForegroundColor Red }
Write-Host ""
