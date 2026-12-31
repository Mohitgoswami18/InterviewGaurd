@echo off
echo ============================================================
echo   Starting Complete InterviewAI Multi-Agent Platform
echo   Backend (FastAPI + 5 Agents): http://localhost:8000
echo   Frontend (Next.js App):       http://localhost:3000
echo ============================================================

start "InterviewAI Backend (Port 8000)" cmd /k "cd /d %~dp0 && python server.py"
timeout /t 2 /nobreak >nul
start "InterviewAI Frontend (Port 3000)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Both servers launched! Open http://localhost:3000 in Chrome/Edge.
pause
