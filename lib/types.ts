export type BookingStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export type Direction = "to_airport" | "from_airport";

export interface Booking {
  id: string;
  created_at: string;
  status: BookingStatus;
  direction: Direction;
  pickup_address: string;
  dropoff_address: string;
  pickup_at: string;
  quoted_price_cad: string;
  passengers: number;
  bags: number;
  flight_number: string | null;
  notes: string | null;
  internal_notes: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
}

export interface AdminUser {
  id: string;
  email: string;
  created_at: string;
}

/**
 * Minimal session payload encoded in the JWT cookie. Keep this small.
 */
export interface SessionPayload {
  sub: string; // admin user id
  email: string;
}
