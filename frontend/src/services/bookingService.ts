import { BookingStatus } from "../types";
import { apiRequest } from "./apiClient";
import { ApiEvent } from "./eventService";

export interface ApiBooking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  unitPrice: number | string;
  totalPrice: number | string;
  status: BookingStatus;
  createdAt: string;
  cancelledAt: string | null;
}

export interface ApiBookingWithEvent extends ApiBooking {
  event: ApiEvent;
}

export interface CreateBookingPayload {
  eventId: string;
  tickets: number;
}

export const bookingService = {
  createBooking(payload: CreateBookingPayload): Promise<{ booking: ApiBooking }> {
    return apiRequest<{ booking: ApiBooking }>("/bookings", {
      method: "POST",
      body: payload,
      requiresAuth: true,
    });
  },

  getMyBookings(): Promise<{ bookings: ApiBookingWithEvent[] }> {
    return apiRequest<{ bookings: ApiBookingWithEvent[] }>("/bookings/my", {
      method: "GET",
      requiresAuth: true,
    });
  },

  cancelBooking(id: string): Promise<{ booking: ApiBooking }> {
    return apiRequest<{ booking: ApiBooking }>(`/bookings/${id}/cancel`, {
      method: "PATCH",
      requiresAuth: true,
    });
  },
};
