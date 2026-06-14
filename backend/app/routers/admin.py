from datetime import date, datetime, time, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.auth.dependencies import get_current_admin
from app.database import get_db
from app.models import Booking, BookingStatus, Room, User
from app.schemas import BookingResponse, RoomCreate, RoomResponse, RoomUpdate

router = APIRouter(prefix="/admin", tags=["admin"])


@router.post("/rooms", response_model=RoomResponse, status_code=status.HTTP_201_CREATED)
def create_room(
    payload: RoomCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    room = Room(**payload.model_dump())
    db.add(room)
    db.commit()
    db.refresh(room)
    return room


@router.put("/rooms/{room_id}", response_model=RoomResponse)
def update_room(
    room_id: int,
    payload: RoomUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    room = db.query(Room).filter(Room.id == room_id).first()
    if room is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Переговорка не найдена")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(room, field, value)

    db.commit()
    db.refresh(room)
    return room


@router.delete("/rooms/{room_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_room(
    room_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    room = db.query(Room).filter(Room.id == room_id).first()
    if room is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Переговорка не найдена")

    db.delete(room)
    db.commit()


@router.get("/bookings", response_model=list[BookingResponse])
def list_all_bookings(
    from_date: date | None = Query(default=None),
    to_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    query = db.query(Booking).options(joinload(Booking.room)).order_by(Booking.start_time.desc())

    if from_date:
        query = query.filter(Booking.start_time >= datetime.combine(from_date, time.min, tzinfo=timezone.utc))
    if to_date:
        query = query.filter(Booking.start_time <= datetime.combine(to_date, time.max, tzinfo=timezone.utc))

    return query.all()
