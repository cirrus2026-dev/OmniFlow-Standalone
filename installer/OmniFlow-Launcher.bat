@echo off
setlocal enabledelayedexpansion
title OmniFlow Enterprise v2 - 1-Click Launcher

set "SCRIPT_DIR=%~dp0"
set "GW_DIR=%SCRIPT_DIR%gateway"
if not exist "%GW_DIR%\src\server.mjs" (
  if exist "%SCRIPT_DIR%..\gateway\src\server.mjs" (
    set "GW_DIR=%SCRIPT_DIR%..\gateway"
  ) else (
    echo [ERROR] gateway folder not found. Please extract the full OmniFlow ZIP before running.
    pause
    exit /b 1
  )
)

for %%I in ("%GW_DIR%\..") do set "ROOT_DIR=%%~fI\"
set "NODE_EXE="
set "NPM_CMD="

if exist "%ROOT_DIR%node.exe" (
  set "NODE_EXE=%ROOT_DIR%node.exe"
) else if exist "%ROOT_DIR%node-runtime\node.exe" (
  set "NODE_EXE=%ROOT_DIR%node-runtime\node.exe"
  set "PATH=%ROOT_DIR%node-runtime;%PATH%"
) else (
  where node >nul 2>&1
  if not errorlevel 1 (
    for /f "delims=" %%N in ('where node') do if not defined NODE_EXE set "NODE_EXE=%%N"
  )
)

if not defined NODE_EXE (
  echo [OmniFlow] Node.js not found. Downloading portable Node.js v22 runtime automatically...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $zip=Join-Path $env:TEMP 'node-v22-win-x64.zip'; $dst='%ROOT_DIR%node-runtime'; Invoke-WebRequest -Uri 'https://nodejs.org/dist/v22.14.0/node-v22.14.0-win-x64.zip' -OutFile $zip; Expand-Archive -Path $zip -DestinationPath $env:TEMP -Force; if(Test-Path $dst){Remove-Item -Recurse -Force $dst}; Move-Item (Join-Path $env:TEMP 'node-v22.14.0-win-x64') $dst; Remove-Item $zip -Force"
  if exist "%ROOT_DIR%node-runtime\node.exe" (
    set "NODE_EXE=%ROOT_DIR%node-runtime\node.exe"
    set "PATH=%ROOT_DIR%node-runtime;%PATH%"
  )
)

if not defined NODE_EXE (
  where docker >nul 2>&1
  if not errorlevel 1 (
    echo [OmniFlow] Starting via Docker Compose...
    pushd "%GW_DIR%"
    docker compose up -d --build
    if not errorlevel 1 (
      start "" "http://127.0.0.1:4003/"
      popd
      exit /b 0
    )
    popd
  )
  echo [ERROR] Could not find or download Node.js 22+. Please install Node.js LTS from https://nodejs.org
  pause
  exit /b 1
)

if not exist "%GW_DIR%\data" mkdir "%GW_DIR%\data"
pushd "%GW_DIR%"

if not exist "node_modules" (
  echo [OmniFlow] First-run setup: installing dependencies...
  call npm install --omit=dev --no-audit --no-fund
  if errorlevel 1 (
    echo [ERROR] npm install failed. Check your internet connection and try again.
    popd
    pause
    exit /b 1
  )
)

if not exist ".env" (
  echo [OmniFlow] First-run setup: generating secure .env configuration...
  "%NODE_EXE%" -e "const fs=require('fs'),crypto=require('crypto');let pin;do{pin=String(crypto.randomInt(100000,1000000));}while(pin==='123456');const pepper=crypto.randomBytes(32).toString('hex');const piiKey=crypto.randomBytes(32).toString('hex');const env=['PORT=4003','NODE_ENV=production','ENABLE_SANDBOX_SIMULATOR=true','ADMIN_PIN='+pin,'OMNIFLOW_V2_HASH_PEPPER='+pepper,'OMNIFLOW_V2_PII_KEY='+piiKey,'OMNIFLOW_V2_DB_PATH=./data/omniflow-v2.db',''].join('\r\n');fs.writeFileSync('.env',env,'utf8');fs.writeFileSync('data/INITIAL_ADMIN_PIN.txt','Initial Admin PIN: '+pin+'\r\n','utf8');console.log('[OmniFlow] Initial Admin PIN generated (saved to gateway/data/INITIAL_ADMIN_PIN.txt): '+pin);"
  if errorlevel 1 (
    echo [ERROR] Failed to initialize .env configuration.
    popd
    pause
    exit /b 1
  )
)

set "APP_PORT=4003"
for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
  if /i "%%A"=="PORT" set "APP_PORT=%%B"
)

echo [OmniFlow] Starting OmniFlow Enterprise v2 silently in background on http://127.0.0.1:%APP_PORT%/ ...
powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -Command "$p=%APP_PORT%; $up=$false; try { $r=Invoke-WebRequest -Uri ('http://127.0.0.1:'+$p+'/health') -TimeoutSec 2 -UseBasicParsing; if($r.StatusCode -eq 200){$up=$true} } catch {}; if(-not $up){ Start-Process -FilePath '%NODE_EXE%' -ArgumentList '--env-file=.env','src\server.mjs' -WorkingDirectory '%GW_DIR%' -WindowStyle Hidden; Start-Sleep -Seconds 3 }; Start-Process ('http://127.0.0.1:'+$p+'/')"
popd
exit /b 0
