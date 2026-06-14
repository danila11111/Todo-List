export type UserRole = "user" | "admin";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface Room {
  id: number;
  name: string;
  floor: number;
  capacity: number;
  equipment: string;
  is_active: boolean;
  created_at: string;
}

export interface Booking {
  id: number;
  room_id: number;
  user_id: number;
  start_time: string;
  end_time: string;
  title: string;
  comment: string | null;
  status: "active" | "cancelled";
  created_at: string;
  room?: Room;
}

export interface AvailabilitySlot {
  start_time: string;
  end_time: string;
  title: string;
  status: string;
}

export interface RoomOccupancy {
  room: Room;
  bookings: AvailabilitySlot[];
}

export interface OccupancyScheduleResponse {
  date: string;
  rooms: RoomOccupancy[];
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}
