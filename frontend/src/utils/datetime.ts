import type { AvailabilitySlot } from "../types";

/** Локаль и часовой пояс для отображения в интерфейсе. */
const LOCALE = "ru-RU";
const TIME_ZONE = "Europe/Moscow";

const timeFormatter = new Intl.DateTimeFormat(LOCALE, {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: TIME_ZONE,
});

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: TIME_ZONE,
});

const dateLongFormatter = new Intl.DateTimeFormat(LOCALE, {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: TIME_ZONE,
});

function parseInstant(iso: string): Date {
  return new Date(iso);
}

/** Время: 14:30 */
export function formatTime(iso: string): string {
  return timeFormatter.format(parseInstant(iso));
}

/** Дата: 07.06.2026 */
export function formatDate(iso: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [year, month, day] = iso.split("-");
    return `${day}.${month}.${year}`;
  }
  return dateFormatter.format(parseInstant(iso));
}

/** Дата и время: 07.06.2026, 14:30 */
export function formatDateTime(iso: string): string {
  const date = dateFormatter.format(parseInstant(iso));
  const time = timeFormatter.format(parseInstant(iso));
  return `${date}, ${time}`;
}

/** Длинная дата: Воскресенье, 7 июня 2026 г. */
export function formatDateRu(iso: string): string {
  const value = dateLongFormatter.format(new Date(`${iso}T12:00:00`));
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Час на шкале: 08:00, 24:00 */
export function formatHour(hour: number): string {
  if (hour === 24) return "24:00";
  return `${String(hour).padStart(2, "0")}:00`;
}

/** Диапазон: 10:00 – 11:30 */
export function formatSlotRange(slot: AvailabilitySlot): string {
  return `${formatTime(slot.start_time)} – ${formatTime(slot.end_time)}`;
}

/** Московский часовой пояс для бронирования (совпадает с отображением). */
const MOSCOW_OFFSET = "+03:00";

/** Диапазон брони по дате и времени в часовом поясе Москвы. */
export function buildBookingRange(date: string, startTime: string, endTime: string) {
  const start = new Date(`${date}T${startTime}:00${MOSCOW_OFFSET}`);
  const end = new Date(`${date}T${endTime}:00${MOSCOW_OFFSET}`);

  if (end <= start) {
    end.setTime(end.getTime() + 24 * 60 * 60 * 1000);
  }

  return {
    startIso: start.toISOString(),
    endIso: end.toISOString(),
  };
}

/** Сегодня в формате YYYY-MM-DD (календарная дата, Москва). */
export function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: TIME_ZONE,
  }).format(new Date());
}
