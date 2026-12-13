import { apiRequest } from "./apiClient";

export interface ApiEvent {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number | string;
  totalSeats: number;
  availableSeats: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ListEventsParams {
  search?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number | string;
  maxPrice?: number | string;
}

export interface CreateEventPayload {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  totalSeats: number;
}

export type UpdateEventPayload = Partial<CreateEventPayload>;

export const eventService = {
  getEvents(params?: ListEventsParams): Promise<{ events: ApiEvent[] }> {
    return apiRequest<{ events: ApiEvent[] }>("/events", {
      method: "GET",
      query: params ? { ...params } : undefined,
    });
  },

  getEventById(id: string): Promise<{ event: ApiEvent }> {
    return apiRequest<{ event: ApiEvent }>(`/events/${id}`, {
      method: "GET",
    });
  },

  createEvent(payload: CreateEventPayload): Promise<{ event: ApiEvent }> {
    return apiRequest<{ event: ApiEvent }>("/events", {
      method: "POST",
      body: payload,
      requiresAuth: true,
    });
  },

  updateEvent(id: string, payload: UpdateEventPayload): Promise<{ event: ApiEvent }> {
    return apiRequest<{ event: ApiEvent }>(`/events/${id}`, {
      method: "PUT",
      body: payload,
      requiresAuth: true,
    });
  },

  deleteEvent(id: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/events/${id}`, {
      method: "DELETE",
      requiresAuth: true,
    });
  },

  addEventSeats(id: string, additionalSeats: number): Promise<{ event: ApiEvent }> {
    return apiRequest<{ event: ApiEvent }>(`/events/${id}/seats`, {
      method: "POST",
      body: { additionalSeats },
      requiresAuth: true,
    });
  },
};
