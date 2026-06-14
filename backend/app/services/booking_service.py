from datetime import datetime, timezone

from sqlalchemy.orm import Session, joinedload

from app.models import Booking, BookingStatus, Room, User, UserRole
from app.schemas import BookingCreate


def has_booking_conflict(db: Session, room_id: int, start_time: datetime, end_time: datetime) -> bool:
    """Проверка пересечения с активными бронями."""
    conflict = (
        db.query(Booking.id)
        .filter(
            Booking.room_id == room_id,
            Booking.status == BookingStatus.active,
            Booking.start_time < end_time,
            Booking.end_time > start_time,
        )
        .first()
    )
    return conflict is not None


def create_booking(db: Session, user: User, payload: BookingCreate) -> Booking:
    room = db.query(Room).filter(Room.id == payload.room_id, Room.is_active.is_(True)).first()
    if room is None:
        raise ValueError("Переговорка не найдена или недоступна")

    start_time = payload.start_time
    end_time = payload.end_time

    if start_time.tzinfo is None:
        start_time = start_time.replace(tzinfo=timezone.utc)
    if end_time.tzinfo is None:
        end_time = end_time.replace(tzinfo=timezone.utc)

    if start_time < datetime.now(timezone.utc):
        raise ValueError("Нельзя бронировать время в прошлом")

    if has_booking_conflict(db, payload.room_id, start_time, end_time):
        raise RuntimeError("На это время переговорка уже забронирована")

    booking = Booking(
        room_id=payload.room_id,
        user_id=user.id,
        start_time=start_time,
        end_time=end_time,
        title=payload.title,
        comment=payload.comment,
        status=BookingStatus.active,
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


def get_user_bookings(db: Session, user_id: int, include_cancelled: bool = False) -> list[Booking]:
    query = db.query(Booking).options(joinedload(Booking.room)).filter(Booking.user_id == user_id)
    if not include_cancelled:
        query = query.filter(Booking.status == BookingStatus.active)
    return query.order_by(Booking.start_time.desc()).all()


def cancel_booking(db: Session, booking_id: int, user: User) -> Booking:
    booking = db.query(Booking).options(joinedload(Booking.room)).filter(Booking.id == booking_id).first()
    if booking is None:
        raise ValueError("Бронь не найдена")

    if booking.user_id != user.id and user.role != UserRole.admin:
        raise PermissionError("Можно отменять только свои брони")

    if booking.status == BookingStatus.cancelled:
        raise ValueError("Бронь уже отменена")

    booking.status = BookingStatus.cancelled
    db.commit()
    db.refresh(booking)
    return booking
