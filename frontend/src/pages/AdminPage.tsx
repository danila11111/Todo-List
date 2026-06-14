import { FormEvent, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import { ApiError, api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import type { Booking, Room } from "../types";
import { formatDateTime } from "../utils/datetime";

export function AdminPage() {
  const { token, isAdmin } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [name, setName] = useState("");
  const [floor, setFloor] = useState(1);
  const [capacity, setCapacity] = useState(4);
  const [equipment, setEquipment] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    if (!token) return;
    const [roomsData, bookingsData] = await Promise.all([
      api.getRooms({}),
      api.adminBookings(token),
    ]);
    setRooms(roomsData);
    setBookings(bookingsData);
  }

  useEffect(() => {
    void loadData();
  }, [token]);

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  async function handleCreateRoom(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError("");
    setSuccess("");
    try {
      await api.adminCreateRoom(token, {
        name,
        floor,
        capacity,
        equipment,
        is_active: true,
      });
      setName("");
      setEquipment("");
      setSuccess("Комната добавлена");
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Ошибка создания комнаты");
    }
  }

  async function handleDeleteRoom(id: number) {
    if (!token) return;
    setError("");
    try {
      await api.adminDeleteRoom(token, id);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Ошибка удаления");
    }
  }

  return (
    <>
      <h1>Админ-панель</h1>
      <p className="muted">Управление переговорками и просмотр всех броней</p>

      <div className="card" style={{ marginBottom: 24 }}>
        <h2>Добавить переговорку</h2>
        <form onSubmit={handleCreateRoom}>
          <div className="form-group">
            <label htmlFor="name">Название</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="form-group">
              <label htmlFor="admin-floor">Этаж</label>
              <input
                id="admin-floor"
                type="number"
                value={floor}
                onChange={(e) => setFloor(Number(e.target.value))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="admin-capacity">Вместимость</label>
              <input
                id="admin-capacity"
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="equipment">Оборудование</label>
            <input id="equipment" value={equipment} onChange={(e) => setEquipment(e.target.value)} />
          </div>
          {error && <p className="error">{error}</p>}
          {success && <p style={{ color: "#059669" }}>{success}</p>}
          <button className="btn" type="submit">
            Создать
          </button>
        </form>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <h2>Переговорки</h2>
        <table>
          <thead>
            <tr>
              <th>Название</th>
              <th>Этаж</th>
              <th>Вместимость</th>
              <th>Оборудование</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((room) => (
              <tr key={room.id}>
                <td>{room.name}</td>
                <td>{room.floor}</td>
                <td>{room.capacity}</td>
                <td>{room.equipment}</td>
                <td>
                  <button className="btn btn-danger" type="button" onClick={() => void handleDeleteRoom(room.id)}>
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Все брони</h2>
        {bookings.length === 0 ? (
          <p className="muted">Броней пока нет</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Комната</th>
                <th>Тема</th>
                <th>Начало</th>
                <th>Конец</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.room?.name ?? booking.room_id}</td>
                  <td>{booking.title}</td>
                  <td>{formatDateTime(booking.start_time)}</td>
                  <td>{formatDateTime(booking.end_time)}</td>
                  <td>
                    <span className="badge">{booking.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
