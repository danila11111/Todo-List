import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { api } from "../api/client";
import { OccupancyTable } from "../components/OccupancyView";
import type { RoomOccupancy } from "../types";
import { formatDateRu, todayIso } from "../utils/datetime";

export function SchedulePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [date, setDate] = useState(searchParams.get("date") || todayIso());
  const [floor, setFloor] = useState("");
  const [occupancy, setOccupancy] = useState<RoomOccupancy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await api.getOccupancySchedule({
          date,
          floor: floor ? Number(floor) : undefined,
        });
        setOccupancy(data.rooms);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [date, floor]);

  function handleSelectRoom(roomId: number) {
    navigate(`/?room=${roomId}&date=${date}`);
  }

  const totalBookings = occupancy.reduce((sum, item) => sum + item.bookings.length, 0);
  const freeRooms = occupancy.filter((item) => item.bookings.length === 0).length;

  return (
    <>
      <h1>Расписание занятости</h1>
      <p className="muted">Смотрите, на какое время переговорки уже забронированы</p>

      <div className="card schedule-filters">
        <div className="filters-row">
          <div className="form-group filter-field-date">
            <label htmlFor="schedule-date">Дата</label>
            <input id="schedule-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="form-group filter-field">
            <label htmlFor="schedule-floor">Этаж</label>
            <select id="schedule-floor" value={floor} onChange={(e) => setFloor(e.target.value)}>
              <option value="">Все</option>
              <option value="1">1</option>
              <option value="2">2</option>
            </select>
          </div>
        </div>
        <p className="muted" style={{ marginTop: 12, marginBottom: 0 }}>
          {formatDateRu(date)} · всего броней: {totalBookings} · свободных комнат: {freeRooms}
        </p>
      </div>

      {loading ? (
        <p className="muted">Загрузка расписания...</p>
      ) : (
        <OccupancyTable date={date} rooms={occupancy} onSelectRoom={handleSelectRoom} />
      )}
    </>
  );
}
