# Схема базы данных

## ER-диаграмма (Mermaid)

Скопируйте в [Miro](https://miro.com) или [draw.io](https://app.diagrams.net):

```mermaid
erDiagram
    users ||--o{ bookings : creates
    rooms ||--o{ bookings : has

    users {
        int id PK
        string email UK
        string hashed_password
        string full_name
        enum role
        datetime created_at
    }

    rooms {
        int id PK
        string name
        int floor
        int capacity
        string equipment
        boolean is_active
        datetime created_at
    }

    bookings {
        int id PK
        int room_id FK
        int user_id FK
        datetime start_time
        datetime end_time
        string title
        string comment
        enum status
        datetime created_at
    }
```

## Таблицы

### users

| Поле | Тип | Описание |
|------|-----|----------|
| id | SERIAL PK | Идентификатор |
| email | VARCHAR UNIQUE | Email для входа |
| hashed_password | VARCHAR | Хеш пароля |
| full_name | VARCHAR | ФИО |
| role | ENUM | `user` / `admin` |
| created_at | TIMESTAMP | Дата регистрации |

### rooms

| Поле | Тип | Описание |
|------|-----|----------|
| id | SERIAL PK | Идентификатор |
| name | VARCHAR | Название («Переговорка А») |
| floor | INT | Этаж |
| capacity | INT | Вместимость |
| equipment | VARCHAR | Проектор, доска и т.д. |
| is_active | BOOLEAN | Доступна для брони |
| created_at | TIMESTAMP | Дата создания |

### bookings

| Поле | Тип | Описание |
|------|-----|----------|
| id | SERIAL PK | Идентификатор |
| room_id | FK → rooms | Переговорка |
| user_id | FK → users | Кто забронировал |
| start_time | TIMESTAMP | Начало |
| end_time | TIMESTAMP | Конец |
| title | VARCHAR | Тема встречи |
| comment | TEXT | Комментарий |
| status | ENUM | `active` / `cancelled` |
| created_at | TIMESTAMP | Дата создания |

## Бизнес-правило: конфликт броней

Две активные брони **одной комнаты** конфликтуют, если интервалы пересекаются:

```
NOT (new_end <= existing_start OR new_start >= existing_end)
```

Проверка выполняется на backend при создании брони.
