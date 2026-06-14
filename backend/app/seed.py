"""Начальное заполнение БД тестовыми данными."""

from app.auth.security import create_user, hash_password
from app.database import Base, SessionLocal, engine
from app.models import Room, User, UserRole


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        if not db.query(User).filter(User.email == "admin@example.com").first():
            create_user(db, "admin@example.com", "admin123", "Администратор", UserRole.admin)

        if not db.query(User).filter(User.email == "user@example.com").first():
            create_user(db, "user@example.com", "user123", "Иван Петров", UserRole.user)

        if db.query(Room).count() == 0:
            rooms = [
                Room(name="Переговорка А", floor=1, capacity=6, equipment="Проектор, доска"),
                Room(name="Переговорка B", floor=1, capacity=4, equipment="TV, Zoom"),
                Room(name="Переговорка C", floor=2, capacity=10, equipment="Проектор, конференц-система"),
                Room(name="Малая комната", floor=2, capacity=3, equipment="Доска"),
            ]
            db.add_all(rooms)
            db.commit()

        print("Seed выполнен успешно")
        print("Админ: admin@example.com / admin123")
        print("Пользователь: user@example.com / user123")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
