@echo off
cd /d "%~dp0"
start "UniTrack server" /min cmd /c "pnpm exec vite --host 127.0.0.1 --port 4180"
timeout /t 3 /nobreak >nul
start "UniTrack" http://127.0.0.1:4180
