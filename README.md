# Система бронирования переговорных комнат

Веб-приложение для бронирования переговорок: просмотр занятости, создание и отмена броней, админ-панель.

**Предмет:** Проектный практикум  
**Методология:** Scrum, Git, таск-трекер, онлайн-доски  
**Команда:** 3–4 человека

## Стек

| Слой | Технологии |
|------|------------|
| Backend | Python 3.11+, FastAPI, SQLAlchemy, PostgreSQL |
| Frontend | React 18, TypeScript, Vite |
| Auth | JWT (Bearer) |
| Инфра | Docker Compose (PostgreSQL) |

## Быстрый старт

### 1. База данных

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

pip install -r requirements.txt
copy .env.example .env
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

API: http://localhost:8000  
Swagger: http://localhost:8000/docs

**Тестовые аккаунты после seed:**
- Админ: `admin@example.com` / `admin123`
- Пользователь: `user@example.com` / `user123`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Приложение: http://localhost:5173

## Структура репозитория

```
├── backend/          # REST API
├── frontend/         # React SPA
├── docs/             # Backlog, ER, Scrum, архитектура
├── .github/          # Шаблоны issues и PR
├── docker-compose.yml
└── README.md
```

## Git workflow

```
main        ← только через Pull Request
develop     ← интеграционная ветка
feature/*   ← одна ветка на задачу (US-XX)
```

Формат коммита: `feat: описание (#US-XX)`

## Документация

- [Product Backlog](docs/BACKLOG.md)
- [ER-диаграмма и схема БД](docs/DATABASE.md)
- [Scrum-процесс](docs/SCRUM.md)
- [Архитектура](docs/ARCHITECTURE.md)

## Спринты (план)

| Спринт | Цель |
|--------|------|
| 1 | MVP: auth, список комнат, бронирование, мои брони |
| 2 | Админка, фильтры, календарь |
| 3 | Полировка, тесты, Docker-деплой |

## Инструменты команды

| Инструмент | Назначение |
|------------|------------|
| GitHub / GitLab | Код, PR, code review |
| Jira / GitHub Projects | Backlog, спринты |
| Miro / draw.io | Диаграммы |
| Discord / Zoom | Daily, planning, retro |
