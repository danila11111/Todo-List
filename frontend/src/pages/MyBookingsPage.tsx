import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import { ApiError, api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import type { Booking } from "../types";
import { formatDateTime } from "../utils/datetime";

export function MyBookingsPage() {
  const { token, user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [loadingId, setLoadingId] = useState<number | null>(null);

  useEffect(() => {
    if (!token) return;
    async function load() {
      const data = await api.myBookings(token!);
      setBookings(data);
    }
    void load();
  }, [token]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  async function handleCancel(id: number) {
    if (!token) return;
    setError("");
    setLoadingId(id);
    try {
      await api.cancelBooking(token, id);
      setBookings((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось отменить бронь");
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <>
      <h1>Мои брони</h1>
      {error && <p className="error">{error}</p>}
      {bookings.length === 0 ? (
        <p className="muted">Активных броней пока нет</p>
      ) : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Комната</th>
                <th>Тема</th>
                <th>Начало</th>
                <th>Конец</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.room?.name ?? `#${booking.room_id}`}</td>
                  <td>{booking.title}</td>
                  <td>{formatDateTime(booking.start_time)}</td>
                  <td>{formatDateTime(booking.end_time)}</td>
                  <td>
                    <button
                      className="btn btn-danger"
                      type="button"
                      disabled={loadingId === booking.id}
                      onClick={() => void handleCancel(booking.id)}
                    >
                      Отменить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
