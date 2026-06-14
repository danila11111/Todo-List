export { formatDateRu, formatHour, formatSlotRange, formatTime, todayIso } from "./datetime";

export const WORK_DAY_START = 8;
export const WORK_DAY_END = 24;

/** Границы шкалы: с 08:00 до 24:00 (полночь) по Москве. */
function getDayBounds(date: string) {
  const dayStart = new Date(`${date}T${String(WORK_DAY_START).padStart(2, "0")}:00:00+03:00`);
  const dayEnd = new Date(`${date}T00:00:00+03:00`);
  dayEnd.setDate(dayEnd.getDate() + 1);
  return { dayStart, dayEnd };
}

/** Позиция блока на шкале дня (в процентах). */
export function slotPosition(startIso: string, endIso: string, date: string) {
  const { dayStart, dayEnd } = getDayBounds(date);
  const totalMs = dayEnd.getTime() - dayStart.getTime();

  const start = new Date(startIso);
  const end = new Date(endIso);

  const clampedStart = Math.max(start.getTime(), dayStart.getTime());
  const clampedEnd = Math.min(end.getTime(), dayEnd.getTime());

  if (clampedEnd <= clampedStart) {
    return null;
  }

  const left = ((clampedStart - dayStart.getTime()) / totalMs) * 100;
  const width = ((clampedEnd - clampedStart) / totalMs) * 100;

  return { left, width };
}

export function workDayHours() {
  const hours: number[] = [];
  for (let h = WORK_DAY_START; h <= WORK_DAY_END; h += 2) {
    hours.push(h);
  }
  return hours;
}
