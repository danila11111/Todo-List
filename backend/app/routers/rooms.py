from datetime import date

from app.utils.timezone_utils import moscow_day_bounds

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Booking, BookingStatus, Room
from app.schemas import (
    AllRoomsOccupancyResponse,
    AvailabilitySlot,
    RoomAvailabilityResponse,
    RoomOccupancyItem,
    RoomResponse,
)

router = APIRouter(prefix="/rooms", tags=["rooms"])


@router.get("", response_model=list[RoomResponse])
def list_rooms(
    floor: int | None = Query(default=None, ge=0),
    min_capacity: int | None = Query(default=None, ge=1),
    active_only: bool = Query(default=True),
    db: Session = Depends(get_db),
):
    query = db.query(Room)
    if active_only:
        query = query.filter(Room.is_active.is_(True))
    if floor is not None:
        query = query.filter(Room.floor == floor)
    if min_capacity is not None:
        query = query.filter(Room.capacity >= min_capacity)
    return query.order_by(Room.floor, Room.name).all()


def _get_room_bookings_for_date(db: Session, room_id: int, booking_date: date) -> list[Booking]:
    day_start, day_end = moscow_day_bounds(booking_date)

    return (
        db.query(Booking)
        .filter(
            Booking.room_id == room_id,
            Booking.status == BookingStatus.active,
            Booking.start_time < day_end,
            Booking.end_time > day_start,
        )
        .order_by(Booking.start_time)
        .all()
    )


@router.get("/occupancy/schedule", response_model=AllRoomsOccupancyResponse)
def get_all_rooms_occupancy(
    booking_date: date = Query(..., alias="date"),
    floor: int | None = Query(default=None, ge=0),
    min_capacity: int | None = Query(default=None, ge=1),
    db: Session = Depends(get_db),
):
    """Занятость всех переговорок на выбранную дату."""
    query = db.query(Room).filter(Room.is_active.is_(True))
    if floor is not None:
        query = query.filter(Room.floor == floor)
    if min_capacity is not None:
        query = query.filter(Room.capacity >= min_capacity)

    rooms = query.order_by(Room.floor, Room.name).all()
    result: list[RoomOccupancyItem] = []

    for room in rooms:
        bookings = _get_room_bookings_for_date(db, room.id, booking_date)
        slots = [
            AvailabilitySlot(
                start_time=b.start_time,
                end_time=b.end_time,
                title=b.title,
                status=b.status,
            )
            for b in bookings
        ]
        result.append(RoomOccupancyItem(room=RoomResponse.model_validate(room), bookings=slots))

    return AllRoomsOccupancyResponse(date=booking_date.isoformat(), rooms=result)


@router.get("/{room_id}", response_model=RoomResponse)
def get_room(room_id: int, db: Session = Depends(get_db)):
    room = db.query(Room).filter(Room.id == room_id).first()
    if room is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Переговорка не найдена")
    return room


@router.get("/{room_id}/availability", response_model=RoomAvailabilityResponse)
def get_room_availability(
    room_id: int,
    booking_date: date = Query(..., alias="date"),
    db: Session = Depends(get_db),
):
    room = db.query(Room).filter(Room.id == room_id).first()
    if room is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Переговорка не найдена")

    bookings = _get_room_bookings_for_date(db, room_id, booking_date)

    slots = [
        AvailabilitySlot(
            start_time=booking.start_time,
            end_time=booking.end_time,
            title=booking.title,
            status=booking.status,
        )
        for booking in bookings
    ]

    return RoomAvailabilityResponse(room_id=room_id, date=booking_date.isoformat(), bookings=slots)
