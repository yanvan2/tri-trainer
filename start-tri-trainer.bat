@echo off
echo Starting Tri-Trainer Application...
echo.

REM Start the backend server in a new window
start "Tri-Trainer Server" cmd /k "cd /d %~dp0 && node server/server.js"

REM Wait 3 seconds for server to start
timeout /t 3 /nobreak >nul

REM Start the frontend dev server in a new window
start "Tri-Trainer Frontend" cmd /k "cd /d %~dp0 && npm run dev"

REM Wait 5 seconds for frontend to start
timeout /t 5 /nobreak >nul

REM Open the app in default browser
start http://localhost:5173

echo.
echo Tri-Trainer is starting...
echo Server: http://localhost:3000
echo Frontend: http://localhost:5173
echo.
echo You can close this window.
timeout /t 3 >nul
exit
