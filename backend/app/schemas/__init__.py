from datetime import datetime, timedelta

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator

from app.models import BookingStatus, UserRole


class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    full_name: str = Field(min_length=2, max_length=255)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    role: UserRole
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class RoomBase(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    floor: int = Field(ge=0, le=100)
    capacity: int = Field(ge=1, le=500)
    equipment: str = Field(default="", max_length=500)
    is_active: bool = True


class RoomCreate(RoomBase):
    pass


class RoomUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    floor: int | None = Field(default=None, ge=0, le=100)
    capacity: int | None = Field(default=None, ge=1, le=500)
    equipment: str | None = Field(default=None, max_length=500)
    is_active: bool | None = None


class RoomResponse(RoomBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class BookingCreate(BaseModel):
    room_id: int
    start_time: datetime
    end_time: datetime
    title: str = Field(default="Встреча", min_length=1, max_length=255)
    comment: str | None = Field(default=None, max_length=1000)

    @model_validator(mode="after")
    def normalize_overnight_booking(self):
        """Если окончание раньше начала — считаем, что бронь до следующего дня (через полночь)."""
        if self.end_time <= self.start_time:
            return self.model_copy(update={"end_time": self.end_time + timedelta(days=1)})
        return self


class BookingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    room_id: int
    user_id: int
    start_time: datetime
    end_time: datetime
    title: str
    comment: str | None
    status: BookingStatus
    created_at: datetime
    room: RoomResponse | None = None


class AvailabilitySlot(BaseModel):
    start_time: datetime
    end_time: datetime
    title: str
    status: BookingStatus


class RoomAvailabilityResponse(BaseModel):
    room_id: int
    date: str
    bookings: list[AvailabilitySlot]


class RoomOccupancyItem(BaseModel):
    room: RoomResponse
    bookings: list[AvailabilitySlot]


class AllRoomsOccupancyResponse(BaseModel):
    date: str
    rooms: list[RoomOccupancyItem]
