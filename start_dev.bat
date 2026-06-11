@echo off
title New Round Up 2 - Dev Mode Launcher
echo ========================================================
echo   New Round Up 2 - Dev Mode Launcher
echo ========================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    pause
    exit /b
)

cd webapp
if not exist node_modules (
    echo [SETUP] Installing dependencies...
    call npm install
)

:: Get local IPv4 address using PowerShell
for /f "usebackq tokens=*" %%a in (`powershell -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.IPAddress -ne '127.0.0.1' -and $_.IPAddress -notlike '169.254.*'} | Select-Object -ExpandProperty IPAddress -First 1"`) do set LOCAL_IP=%%a

echo.
echo ========================================================
echo   DEV SERVER READY!
echo.
echo   🌐 Local: http://localhost:3001/
if not "%LOCAL_IP%"=="" (
echo   📱 Network: http://%LOCAL_IP%:3001/
)
echo ========================================================
echo.

call npm run dev -- --hostname 0.0.0.0 --port 3001
pause
