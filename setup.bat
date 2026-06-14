@echo off
chcp 65001 >nul
cd /d %~dp0backend
if not exist .venv (
    echo Создание виртуального окружения...
    python -m venv .venv
    .venv\Scripts\pip install -r requirements.txt
    copy /Y .env.example .env
    .venv\Scripts\python -m app.seed
)
cd /d %~dp0frontend
if not exist node_modules (
    echo Установка npm-зависимостей...
    call npm install
)
echo.
echo Первоначальная настройка завершена.
echo Запустите start.bat для старта проекта.
pause
