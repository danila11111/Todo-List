import type { AvailabilitySlot } from "../types";
import { formatHour, formatSlotRange, formatTime } from "../utils/datetime";
import { slotPosition, workDayHours, WORK_DAY_END, WORK_DAY_START } from "../utils/schedule";

interface DayTimelineProps {
  date: string;
  bookings: AvailabilitySlot[];
  compact?: boolean;
}

export function DayTimeline({ date, bookings, compact = false }: DayTimelineProps) {
  const hours = workDayHours();

  return (
    <div className={`timeline ${compact ? "timeline-compact" : ""}`}>
      {!compact && (
        <div className="timeline-axis">
          {hours.map((hour) => (
            <span key={hour} className="timeline-hour">
              {formatHour(hour)}
            </span>
          ))}
        </div>
      )}
      <div className="timeline-track">
        {bookings.map((slot, index) => {
          const pos = slotPosition(slot.start_time, slot.end_time, date);
          if (!pos) return null;

          return (
            <div
              key={`${slot.start_time}-${index}`}
              className="timeline-block"
              style={{ left: `${pos.left}%`, width: `${pos.width}%` }}
              title={`${formatSlotRange(slot)} — ${slot.title}`}
            >
              {!compact && (
                <span className="timeline-block-label">
                  {formatTime(slot.start_time)}–{formatTime(slot.end_time)}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {compact ? (
        <div className="timeline-compact-labels">
          <span>{formatHour(WORK_DAY_START)}</span>
          <span>{formatHour(WORK_DAY_END)}</span>
        </div>
      ) : (
        <div className="timeline-legend">
          <span className="legend-free">Свободно</span>
          <span className="legend-busy">Занято</span>
        <span className="muted">
          Часы: {formatHour(WORK_DAY_START)} – {formatHour(WORK_DAY_END)}
        </span>
        </div>
      )}
    </div>
  );
}

interface OccupancyTableProps {
  date: string;
  rooms: Array<{
    room: { id: number; name: string; floor: number; capacity: number };
    bookings: AvailabilitySlot[];
  }>;
  onSelectRoom?: (roomId: number) => void;
}

export function OccupancyTable({ date, rooms, onSelectRoom }: OccupancyTableProps) {
  if (rooms.length === 0) {
    return <p className="muted">Переговорки не найдены</p>;
  }

  return (
    <div className="occupancy-list">
      {rooms.map(({ room, bookings }) => (
        <div key={room.id} className="occupancy-row card">
          <div className="occupancy-row-header">
            <div>
              <h3 style={{ marginBottom: 4 }}>{room.name}</h3>
              <p className="muted" style={{ margin: 0 }}>
                Этаж {room.floor} · до {room.capacity} чел.
              </p>
            </div>
            <div className="occupancy-status">
              {bookings.length === 0 ? (
                <span className="badge badge-free">Свободна</span>
              ) : (
                <span className="badge badge-busy">
                  {bookings.length} {bookings.length === 1 ? "бронь" : "брони"}
                </span>
              )}
              {onSelectRoom && (
                <button className="btn btn-secondary" type="button" onClick={() => onSelectRoom(room.id)}>
                  Забронировать
                </button>
              )}
            </div>
          </div>

          {bookings.length === 0 ? (
            <p className="muted">На этот день броней нет — комната свободна</p>
          ) : (
            <>
              <ul className="slot-list slot-list-detailed">
                {bookings.map((slot, index) => (
                  <li key={`${slot.start_time}-${index}`}>
                    <strong>{formatSlotRange(slot)}</strong>
                    <span>{slot.title}</span>
                  </li>
                ))}
              </ul>
              <DayTimeline date={date} bookings={bookings} />
            </>
          )}
        </div>
      ))}
    </div>
  );
}
