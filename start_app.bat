@echo off
echo Starting Tri-Trainer...

:: Start Backend Server
start "Tri-Trainer Backend" cmd /k "cd server && npm run dev"

:: Start Frontend Application
start "Tri-Trainer App" cmd /k "npm run dev"

echo Servers launched in new windows.
echo You can close this window now.
exit
