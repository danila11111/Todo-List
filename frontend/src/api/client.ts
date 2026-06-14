const API_BASE = "/api";
const REQUEST_TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers, signal: controller.signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError(
        0,
        "Сервер не отвечает. Запустите backend (порт 8000) и PostgreSQL через start.bat",
      );
    }
    throw new ApiError(0, "Не удалось подключиться к серверу. Проверьте, что backend запущен");
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let message = "Ошибка запроса";
    try {
      const data = (await response.json()) as { detail?: string | { msg: string }[] };
      if (typeof data.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data.detail) && data.detail[0]?.msg) {
        message = data.detail[0].msg;
      }
    } catch {
      // оставляем дефолтное сообщение
    }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  register: (body: { email: string; password: string; full_name: string }) =>
    request<import("../types").TokenResponse>("/auth/register", { method: "POST", body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    request<import("../types").TokenResponse>("/auth/login", { method: "POST", body: JSON.stringify(body) }),

  me: (token: string) => request<import("../types").User>("/auth/me", {}, token),

  getRooms: (params?: { floor?: number; min_capacity?: number }) => {
    const search = new URLSearchParams();
    if (params?.floor !== undefined) search.set("floor", String(params.floor));
    if (params?.min_capacity !== undefined) search.set("min_capacity", String(params.min_capacity));
    const query = search.toString();
    return request<import("../types").Room[]>(`/rooms${query ? `?${query}` : ""}`);
  },

  getAvailability: (roomId: number, date: string) =>
    request<{ room_id: number; date: string; bookings: import("../types").AvailabilitySlot[] }>(
      `/rooms/${roomId}/availability?date=${date}`,
    ),

  getOccupancySchedule: (params: { date: string; floor?: number; min_capacity?: number }) => {
    const search = new URLSearchParams({ date: params.date });
    if (params.floor !== undefined) search.set("floor", String(params.floor));
    if (params.min_capacity !== undefined) search.set("min_capacity", String(params.min_capacity));
    return request<import("../types").OccupancyScheduleResponse>(`/rooms/occupancy/schedule?${search}`);
  },

  createBooking: (
    token: string,
    body: { room_id: number; start_time: string; end_time: string; title: string; comment?: string },
  ) =>
    request<import("../types").Booking>("/bookings", { method: "POST", body: JSON.stringify(body) }, token),

  myBookings: (token: string) => request<import("../types").Booking[]>("/bookings/my", {}, token),

  cancelBooking: (token: string, id: number) =>
    request<import("../types").Booking>(`/bookings/${id}`, { method: "DELETE" }, token),

  adminCreateRoom: (token: string, body: Omit<import("../types").Room, "id" | "created_at">) =>
    request<import("../types").Room>("/admin/rooms", { method: "POST", body: JSON.stringify(body) }, token),

  adminUpdateRoom: (token: string, id: number, body: Partial<import("../types").Room>) =>
    request<import("../types").Room>(`/admin/rooms/${id}`, { method: "PUT", body: JSON.stringify(body) }, token),

  adminDeleteRoom: (token: string, id: number) =>
    request<void>(`/admin/rooms/${id}`, { method: "DELETE" }, token),

  adminBookings: (token: string) => request<import("../types").Booking[]>("/admin/bookings", {}, token),
};
