import { FormEvent, useState } from "react";
import { Armchair, Pencil, Plus, PlusCircle, Trash2, X } from "lucide-react";
import { EVENT_CATEGORIES } from "../data/mockData";
import { BookingItem, EventFormInput, EventItem } from "../types";
import { formatCurrency, formatEventDate, toDatetimeLocalValue } from "../utils/formatters";

interface AdminDashboardProps {
  events: EventItem[];
  bookings: BookingItem[];
  onAddEvent: (input: EventFormInput) => Promise<string | null>;
  onUpdateEvent: (eventId: string, input: EventFormInput) => Promise<string | null>;
  onDeleteEvent: (eventId: string) => Promise<string | null>;
  onAddSeats: (eventId: string, seatsToAdd: number) => Promise<string | null>;
}

const EMPTY_FORM: EventFormInput = {
  eventCode: "",
  name: "",
  venue: "",
  category: EVENT_CATEGORIES[0],
  dateTime: "",
  ticketPrice: 50,
  totalSeats: 100,
};

export function AdminDashboard({
  events,
  bookings,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onAddSeats,
}: AdminDashboardProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [formState, setFormState] = useState<EventFormInput>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [seatInputs, setSeatInputs] = useState<Record<string, string>>({});

  const totalCapacity = events.reduce((sum, e) => sum + e.totalSeats, 0);
  const totalAvailable = events.reduce((sum, e) => sum + e.availableSeats, 0);
  const confirmedBookingsCount = bookings.filter((b) => b.status === "CONFIRMED").length;

  const openCreateForm = () => {
    setEditingEventId(null);
    setFormState({
      ...EMPTY_FORM,
      dateTime: toDatetimeLocalValue(new Date(Date.now() + 7 * 86400000).toISOString()),
    });
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (event: EventItem) => {
    setEditingEventId(event.id);
    setFormState({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: toDatetimeLocalValue(event.dateTime),
      ticketPrice: event.ticketPrice,
      totalSeats: event.totalSeats,
      imageUrl: event.imageUrl,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formState.eventCode.trim() || !formState.name.trim() || !formState.venue.trim()) {
      setFormError("Event code, name, and venue are required.");
      return;
    }
    if (!formState.dateTime) {
      setFormError("Please select a valid date and time.");
      return;
    }
    if (formState.ticketPrice < 0 || formState.totalSeats < 0) {
      setFormError("Ticket price and total seats must be 0 or greater.");
      return;
    }

    const payload: EventFormInput = {
      ...formState,
      eventCode: formState.eventCode.trim().toUpperCase(),
      name: formState.name.trim(),
      venue: formState.venue.trim(),
      dateTime: new Date(formState.dateTime).toISOString(),
    };

    setFormError(null);
    setIsSubmitting(true);
    try {
      const err = editingEventId
        ? await onUpdateEvent(editingEventId, payload)
        : await onAddEvent(payload);

      if (err) {
        setFormError(err);
        return;
      }

      setFormOpen(false);
      setEditingEventId(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSeatSubmit = async (eventId: string) => {
    const raw = seatInputs[eventId] ?? "10";
    const count = Number(raw);
    if (Number.isNaN(count) || count < 1) return;
    setActionError(null);
    const err = await onAddSeats(eventId, Math.floor(count));
    if (err) {
      setActionError(err);
      return;
    }
    setSeatInputs((prev) => ({ ...prev, [eventId]: "" }));
  };

  const handleDeleteClick = async (eventId: string) => {
    setActionError(null);
    const err = await onDeleteEvent(eventId);
    if (err) {
      setActionError(err);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Admin Dashboard</h2>
          <p className="text-sm text-slate-500">
            Create, update, delete events, and manage seat capacity.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Event
        </button>
      </div>

      {actionError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {actionError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Events
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{events.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Seat Capacity
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{totalCapacity}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Available Seats
          </p>
          <p className="mt-1 text-2xl font-bold text-indigo-600">{totalAvailable}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Confirmed Bookings
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{confirmedBookingsCount}</p>
        </div>
      </div>

      {formOpen && (
        <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">
              {editingEventId ? "Update Event" : "Create New Event"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close event form"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {formError && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {formError}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Event Code</label>
              <input
                type="text"
                required
                value={formState.eventCode}
                onChange={(e) => setFormState((prev) => ({ ...prev, eventCode: e.target.value }))}
                placeholder="e.g. TECH-2026-09"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Event Name</label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Event title"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Venue</label>
              <input
                type="text"
                required
                value={formState.venue}
                onChange={(e) => setFormState((prev) => ({ ...prev, venue: e.target.value }))}
                placeholder="Venue location"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Category</label>
              <select
                value={formState.category}
                onChange={(e) => setFormState((prev) => ({ ...prev, category: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Date &amp; Time</label>
              <input
                type="datetime-local"
                required
                value={formState.dateTime}
                onChange={(e) => setFormState((prev) => ({ ...prev, dateTime: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Price ($)</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={formState.ticketPrice}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, ticketPrice: Number(e.target.value) }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Total Seats</label>
                <input
                  type="number"
                  min={0}
                  step="1"
                  required
                  value={formState.totalSeats}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, totalSeats: Number(e.target.value) }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div className="flex items-end justify-end gap-2 sm:col-span-2 lg:col-span-3">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Saving..." : editingEventId ? "Save Changes" : "Create Event"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Event</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Date &amp; Venue</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Seats</th>
                <th className="px-4 py-3.5">Add Seats</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((event) => (
                <tr key={event.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">{event.name}</p>
                    <p className="text-xs text-slate-500">{event.eventCode}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                      {event.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    <p>{formatEventDate(event.dateTime)}</p>
                    <p className="text-xs text-slate-400">{event.venue}</p>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-900">
                    {formatCurrency(event.ticketPrice)}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    <span className="font-semibold">{event.availableSeats}</span> /{" "}
                    {event.totalSeats}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        placeholder="+10"
                        aria-label={`Add seats for ${event.name}`}
                        value={seatInputs[event.id] ?? ""}
                        onChange={(e) =>
                          setSeatInputs((prev) => ({ ...prev, [event.id]: e.target.value }))
                        }
                        className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => void handleSeatSubmit(event.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        <Armchair className="h-3.5 w-3.5" />
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditForm(event)}
                        aria-label={`Edit ${event.name}`}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteClick(event.id)}
                        aria-label={`Delete ${event.name}`}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
