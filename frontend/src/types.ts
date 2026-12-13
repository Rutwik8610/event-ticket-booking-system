export type Role = "USER" | "ADMIN";

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export type ActiveTab = "home" | "events" | "bookings" | "admin";

export type AuthModalMode = "login" | "register" | null;

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface MockUserRecord extends User {
  password: string;
}

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string; // ISO string
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  imageUrl: string;
}

export interface BookingEventSummary {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
}

export interface BookingItem {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
  cancelledAt: string | null;
  event?: BookingEventSummary;
}

export interface FilterState {
  search: string;
  category: string;
  startDate: string;
  endDate: string;
  minPrice: string;
  maxPrice: string;
}

export interface EventFormInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  totalSeats: number;
  imageUrl?: string;
}
