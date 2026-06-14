from datetime import date, datetime, time, timedelta, timezone

# Москва: UTC+3 (фиксированный offset, работает на Windows без пакета tzdata)
MOSCOW_TZ = timezone(timedelta(hours=3))


def moscow_day_bounds(booking_date: date) -> tuple[datetime, datetime]:
    """Границы календарного дня по московскому времени."""
    day_start = datetime.combine(booking_date, time.min, tzinfo=MOSCOW_TZ)
    day_end = datetime.combine(booking_date, time.max, tzinfo=MOSCOW_TZ)
    return day_start, day_end
