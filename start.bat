@echo off
chcp 65001 >nul
echo Запуск PostgreSQL...
docker compose -p meeting_rooms up -d
echo.
echo Запуск backend на http://localhost:8000
start "Backend" cmd /k "cd /d %~dp0backend && .venv\Scripts\uvicorn app.main:app --reload --port 8000"
timeout /t 3 /nobreak >nul
echo.
echo Запуск frontend на http://localhost:5173
start "Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"
echo.
echo Готово! Откройте http://localhost:5173
pause
