# Архитектура

## C4 Context (уровень системы)

```mermaid
flowchart LR
    User[Пользователь] --> Web[Веб-приложение]
    Admin[Администратор] --> Web
    Web --> API[REST API]
    API --> DB[(PostgreSQL)]
```

## C4 Container

```mermaid
flowchart TB
    subgraph client [Клиент]
        SPA[React SPA]
    end

    subgraph server [Сервер]
        API[FastAPI]
    end

    subgraph data [Данные]
        PG[(PostgreSQL)]
    end

    SPA -->|HTTP JSON + JWT| API
    API -->|SQLAlchemy| PG
```

## Sequence: создание брони

```mermaid
sequenceDiagram
    participant U as Пользователь
    participant F as Frontend
    participant A as API
    participant D as PostgreSQL

    U->>F: Выбирает комнату и время
    F->>A: POST /bookings + JWT
    A->>D: Проверка пересечений
    alt Конфликт
        D-->>A: Есть пересечение
        A-->>F: 409 Conflict
        F-->>U: Сообщение об ошибке
    else OK
        D-->>A: Нет конфликта
        A->>D: INSERT booking
        A-->>F: 201 Created
        F-->>U: Успех
    end
```

## API Endpoints

| Метод | Путь | Описание | Auth |
|-------|------|----------|------|
| POST | /auth/register | Регистрация | — |
| POST | /auth/login | Вход, JWT | — |
| GET | /auth/me | Текущий пользователь | JWT |
| GET | /rooms | Список комнат | — |
| GET | /rooms/{id} | Одна комната | — |
| GET | /rooms/occupancy/schedule | Занятость всех комнат на дату | — |
| GET | /rooms/{id}/availability | Занятость одной комнаты на дату | — |
| POST | /bookings | Создать бронь | JWT |
| GET | /bookings/my | Мои брони | JWT |
| DELETE | /bookings/{id} | Отменить бронь | JWT |
| POST | /admin/rooms | Создать комнату | Admin |
| PUT | /admin/rooms/{id} | Обновить комнату | Admin |
| DELETE | /admin/rooms/{id} | Удалить комнату | Admin |
| GET | /admin/bookings | Все брони | Admin |

## Структура backend

```
backend/app/
├── main.py           # Точка входа FastAPI
├── config.py         # Настройки из .env
├── database.py       # SQLAlchemy session
├── models/           # ORM-модели
├── schemas/          # Pydantic-схемы
├── routers/          # HTTP-роуты
├── services/         # Бизнес-логика
└── auth/             # JWT, зависимости
```

## Структура frontend

```
frontend/src/
├── api/              # HTTP-клиент
├── components/       # UI-компоненты
├── context/          # Auth context
├── pages/            # Страницы
├── types/            # TypeScript типы
└── App.tsx           # Роутинг
```
