@echo off
title New Round Up 2 - Learning App Launcher
echo ========================================================
echo   New Round Up 2 - Hoc Tieng Anh Cung Be 🌟
echo   Locally Hosted Web Application Launcher
echo ========================================================
echo.

:: 1. Check Node.js installation
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Khong tim thay Node.js tren may tinh cua ban!
    echo Vui long tai xuong va cai dat Node.js tai: https://nodejs.org/
    echo Sau khi cai dat xong, hay chay lai file nay.
    echo.
    pause
    exit /b
)

echo [OK] Da tim thay Node.js.
echo.

:: 2. Enter webapp directory and setup
cd webapp

if not exist node_modules (
    echo [SETUP] Dang tai va cai dat cac thu vien can thiet... [Vui long cho trong giay lat]
    call npm install
    if errorlevel 1 (
        echo [ERROR] Cai dat thu vien that bai. Vui long kiem tra ket noi mang va thu lai.
        pause
        exit /b
    )
)

if not exist .next (
    echo [BUILD] Dang bien dich ung dung [Production Build]...
    call npm run build
    if errorlevel 1 (
        echo [ERROR] Bien dich ung dung that bai.
        pause
        exit /b
    )
)

:: 3. Get local IPv4 address using PowerShell (escape pipes as ^|)
for /f "usebackq tokens=*" %%a in (`powershell -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.IPAddress -ne '127.0.0.1' -and $_.IPAddress -notlike '169.254.*'} | Select-Object -ExpandProperty IPAddress -First 1"`) do set LOCAL_IP=%%a

echo.
echo ========================================================
echo   UNG DUNG DA SAN SANG DE TRUY CAP!
echo.
echo   🌐 Truy cap tu may nay:
echo      http://localhost:3001/
echo.
if not "%LOCAL_IP%"=="" (
echo   📱 Truy cap tu thiet bi khac [iPad, dien thoai, laptop]:
echo      http://%LOCAL_IP%:3001/
echo.
echo      Luu y: Thiet bi cua be phai dung chung Wi-Fi voi may tinh nay
)
echo ========================================================
echo.
echo   Nhan Ctrl+C neu ban muon dung ung dung.
echo.

call npm run start -- --hostname 0.0.0.0 --port 3001
pause
