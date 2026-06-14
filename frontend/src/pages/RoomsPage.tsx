import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { ApiError, api } from "../api/client";
import { DayTimeline } from "../components/OccupancyView";
import { useAuth } from "../context/AuthContext";
import type { AvailabilitySlot, Room, RoomOccupancy } from "../types";
import { buildBookingRange, formatDateRu, formatSlotRange, todayIso } from "../utils/datetime";

function formatBookingsCount(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} бронь`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} брони`;
  return `${count} броней`;
}

export function RoomsPage() {
  const { token, user } = useAuth();
  const [searchParams] = useSearchParams();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [occupancy, setOccupancy] = useState<RoomOccupancy[]>([]);
  const [floor, setFloor] = useState("");
  const [minCapacity, setMinCapacity] = useState("");
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [date, setDate] = useState(searchParams.get("date") || todayIso());
  const [bookingDate, setBookingDate] = useState(todayIso());
  const [bookingSlots, setBookingSlots] = useState<AvailabilitySlot[]>([]);
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("11:00");
  const [title, setTitle] = useState("Встреча");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const occupancyMap = useMemo(() => {
    const map = new Map<number, AvailabilitySlot[]>();
    for (const item of occupancy) {
      map.set(item.room.id, item.bookings);
    }
    return map;
  }, [occupancy]);

  function openBooking(room: Room) {
    setBookingDate(date);
    setSelectedRoom(room);
    setError("");
    setSuccess("");
  }

  useEffect(() => {
    if (!selectedRoom) return;
    async function loadBookingAvailability() {
      const data = await api.getAvailability(selectedRoom!.id, bookingDate);
      setBookingSlots(data.bookings);
    }
    void loadBookingAvailability();
  }, [selectedRoom, bookingDate]);

  useEffect(() => {
    async function loadRooms() {
      try {
        const data = await api.getRooms({
          floor: floor ? Number(floor) : undefined,
          min_capacity: minCapacity ? Number(minCapacity) : undefined,
        });
        setRooms(data);
        setPageError("");

        const roomIdParam = searchParams.get("room");
        if (roomIdParam) {
          const room = data.find((r) => r.id === Number(roomIdParam));
          if (room) {
            const paramDate = searchParams.get("date") || date;
            setBookingDate(paramDate);
            setSelectedRoom(room);
          }
        }
      } catch (err) {
        setPageError(err instanceof ApiError ? err.message : "Не удалось загрузить переговорки");
        setRooms([]);
      }
    }
    void loadRooms();
  }, [floor, minCapacity, searchParams]);

  useEffect(() => {
    async function loadOccupancy() {
      setPageLoading(true);
      try {
        const data = await api.getOccupancySchedule({
          date,
          floor: floor ? Number(floor) : undefined,
          min_capacity: minCapacity ? Number(minCapacity) : undefined,
        });
        setOccupancy(data.rooms);
        setPageError("");
      } catch (err) {
        setPageError(err instanceof ApiError ? err.message : "Не удалось загрузить расписание");
        setOccupancy([]);
      } finally {
        setPageLoading(false);
      }
    }
    void loadOccupancy();
  }, [date, floor, minCapacity]);

  async function handleBooking(e: FormEvent) {
    e.preventDefault();
    if (!token || !selectedRoom) {
      setError("Войдите, чтобы забронировать переговорку");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    const { startIso, endIso } = buildBookingRange(bookingDate, startTime, endTime);

    if (new Date(endIso) <= new Date(startIso)) {
      setError("Время окончания должно быть позже начала");
      setLoading(false);
      return;
    }

    try {
      await api.createBooking(token, {
        room_id: selectedRoom.id,
        start_time: startIso,
        end_time: endIso,
        title,
        comment: comment || undefined,
      });
      setSuccess("Бронь создана успешно");
      const [scheduleData, availability] = await Promise.all([
        api.getOccupancySchedule({
          date,
          floor: floor ? Number(floor) : undefined,
          min_capacity: minCapacity ? Number(minCapacity) : undefined,
        }),
        api.getAvailability(selectedRoom.id, bookingDate),
      ]);
      setOccupancy(scheduleData.rooms);
      setBookingSlots(availability.bookings);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось создать бронь");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Переговорные комнаты</h1>
      <p className="muted">
        Выберите дату, посмотрите занятость и забронируйте свободное время.{" "}
        <Link to={`/schedule?date=${date}`}>Полное расписание →</Link>
      </p>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filters-row">
          <div className="form-group filter-field-date">
            <label htmlFor="date">Дата просмотра</label>
            <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="form-group filter-field">
            <label htmlFor="floor">Этаж</label>
            <select id="floor" value={floor} onChange={(e) => setFloor(e.target.value)}>
              <option value="">Все</option>
              <option value="1">1</option>
              <option value="2">2</option>
            </select>
          </div>
          <div className="form-group filter-field-wide">
            <label htmlFor="capacity">Мин. вместимость</label>
            <input
              id="capacity"
              type="number"
              min={1}
              value={minCapacity}
              onChange={(e) => setMinCapacity(e.target.value)}
              placeholder="Любая"
            />
          </div>
        </div>
        <span className="date-hint">{formatDateRu(date)}</span>
      </div>

      {pageError && (
        <div className="card" style={{ marginBottom: 20, borderColor: "#fca5a5" }}>
          <p className="error" style={{ margin: 0 }}>{pageError}</p>
          <p className="muted" style={{ marginTop: 8, marginBottom: 0 }}>
            Запустите проект через <strong>start.bat</strong> в папке проекта или проверьте, что backend работает на порту 8000.
          </p>
        </div>
      )}

      {pageLoading && !pageError && <p className="muted">Загрузка переговорок...</p>}

      {!pageLoading && !pageError && rooms.length === 0 && (
        <p className="muted">Переговорки не найдены. Запустите seed: <code>python -m app.seed</code></p>
      )}

      <div className="grid">
        {rooms.map((room) => {
          const bookings = occupancyMap.get(room.id) ?? [];
          return (
            <div key={room.id} className="card room-card">
              <div className="room-card-header">
                <h3>{room.name}</h3>
                {bookings.length === 0 ? (
                  <span className="badge badge-free">Свободна</span>
                ) : (
                  <span className="badge badge-busy">{formatBookingsCount(bookings.length)}</span>
                )}
              </div>
              <p className="muted">
                Этаж {room.floor} · до {room.capacity} чел.
              </p>
              <p>{room.equipment || "Без оборудования"}</p>

              <DayTimeline date={date} bookings={bookings} compact />

              <div className="room-card-actions">
                <Link className="btn btn-secondary room-card-btn" to={`/schedule?date=${date}`}>
                  Подробное расписание
                </Link>
                <button className="btn room-card-btn" type="button" onClick={() => openBooking(room)}>
                  Забронировать
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {selectedRoom && (
        <div className="card" style={{ marginTop: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <h2 style={{ margin: 0 }}>{selectedRoom.name}</h2>
            <button className="btn btn-secondary" type="button" onClick={() => setSelectedRoom(null)}>
              Закрыть
            </button>
          </div>

          {!user && (
            <p className="error">
              Для бронирования нужно <Link to="/login">войти</Link>
            </p>
          )}

          <h3>Занятость на {bookingDate}</h3>
          {bookingSlots.length === 0 ? (
            <p className="muted">На этот день активных броней нет — можно выбрать любое время</p>
          ) : (
            <>
              <ul className="slot-list slot-list-detailed">
                {bookingSlots.map((slot, index) => (
                  <li key={`${slot.start_time}-${index}`}>
                    <strong>{formatSlotRange(slot)}</strong>
                    <span>{slot.title}</span>
                  </li>
                ))}
              </ul>
              <DayTimeline date={bookingDate} bookings={bookingSlots} />
            </>
          )}

          <form onSubmit={handleBooking} style={{ marginTop: 20 }}>
            <div className="form-group">
              <label htmlFor="booking-date">Дата бронирования</label>
              <input
                id="booking-date"
                type="date"
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                required
              />
              <span className="date-hint">{formatDateRu(bookingDate)}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="form-group">
                <label htmlFor="start">Начало</label>
                <input id="start" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
              </div>
              <div className="form-group">
                <label htmlFor="end">Конец</label>
                <input id="end" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="title">Тема встречи</label>
              <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="form-group">
              <label htmlFor="comment">Комментарий</label>
              <textarea id="comment" rows={2} value={comment} onChange={(e) => setComment(e.target.value)} />
            </div>
            {error && <p className="error">{error}</p>}
            {success && <p style={{ color: "#059669" }}>{success}</p>}
            <button className="btn" type="submit" disabled={loading || !user}>
              {loading ? "Сохранение..." : "Забронировать"}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
