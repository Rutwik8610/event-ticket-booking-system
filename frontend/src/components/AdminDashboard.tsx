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
          <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
            Administration
          </span>
          <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Admin Dashboard</h2>
          <p className="text-sm text-slate-400">
            Create, update, delete events, and manage seat capacity.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/25 transition-all hover:brightness-110"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Event
        </button>
      </div>

      {actionError && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {actionError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#17213A] p-4 shadow-md">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Events
          </p>
          <p className="mt-1 text-2xl font-bold text-white">{events.length}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#17213A] p-4 shadow-md">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Seat Capacity
          </p>
          <p className="mt-1 text-2xl font-bold text-white">{totalCapacity}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#17213A] p-4 shadow-md">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Available Seats
          </p>
          <p className="mt-1 text-2xl font-bold text-blue-400">{totalAvailable}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#17213A] p-4 shadow-md">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Confirmed Bookings
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-400">{confirmedBookingsCount}</p>
        </div>
      </div>

      {formOpen && (
        <div className="rounded-2xl border border-[#8B5CF6]/40 bg-[#11182B] p-6 shadow-xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">
              {editingEventId ? "Update Event" : "Create New Event"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close event form"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {formError && (
            <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
              {formError}
            </div>
          )}

          <form
            onSubmit={handleFormSubmit}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Event Code</label>
              <input
                type="text"
                required
                value={formState.eventCode}
                onChange={(e) => setFormState((prev) => ({ ...prev, eventCode: e.target.value }))}
                placeholder="e.g. TECH-2026-09"
                className="w-full rounded-xl border border-white/15 bg-[#0B1020] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Event Name</label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Event title"
                className="w-full rounded-xl border border-white/15 bg-[#0B1020] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Venue</label>
              <input
                type="text"
                required
                value={formState.venue}
                onChange={(e) => setFormState((prev) => ({ ...prev, venue: e.target.value }))}
                placeholder="Venue location"
                className="w-full rounded-xl border border-white/15 bg-[#0B1020] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Category</label>
              <select
                value={formState.category}
                onChange={(e) => setFormState((prev) => ({ ...prev, category: e.target.value }))}
                className="w-full rounded-xl border border-white/15 bg-[#0B1020] px-3 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Date &amp; Time
              </label>
              <input
                type="datetime-local"
                required
                value={formState.dateTime}
                onChange={(e) => setFormState((prev) => ({ ...prev, dateTime: e.target.value }))}
                className="w-full rounded-xl border border-white/15 bg-[#0B1020] px-3 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Price ($)</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={formState.ticketPrice}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, ticketPrice: Number(e.target.value) }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#0B1020] px-3 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Total Seats
                </label>
                <input
                  type="number"
                  min={0}
                  step="1"
                  required
                  value={formState.totalSeats}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, totalSeats: Number(e.target.value) }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#0B1020] px-3 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
                />
              </div>
            </div>

            <div className="flex items-end justify-end gap-2 sm:col-span-2 lg:col-span-3">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/25 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Saving..." : editingEventId ? "Save Changes" : "Create Event"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#11182B] shadow-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10 text-left text-sm">
            <thead className="bg-[#17213A] text-xs font-semibold uppercase tracking-wider text-slate-400">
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
            <tbody className="divide-y divide-white/10">
              {events.map((event) => (
                <tr key={event.id} className="transition-colors hover:bg-white/[0.03]">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-white">{event.name}</p>
                    <p className="text-xs text-slate-400">{event.eventCode}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-md bg-[#8B5CF6]/15 px-2 py-0.5 text-xs font-semibold text-violet-300 ring-1 ring-[#8B5CF6]/30">
                      {event.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-300">
                    <p>{formatEventDate(event.dateTime)}</p>
                    <p className="text-xs text-slate-500">{event.venue}</p>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-white">
                    {formatCurrency(event.ticketPrice)}
                  </td>
                  <td className="px-4 py-3.5 text-slate-300">
                    <span className="font-semibold text-white">{event.availableSeats}</span> /{" "}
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
                        className="w-16 rounded-lg border border-white/15 bg-[#0B1020] px-2 py-1 text-xs text-white placeholder:text-slate-500 focus:border-[#8B5CF6] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => void handleSeatSubmit(event.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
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
                        className="rounded-lg border border-white/15 bg-[#17213A] p-1.5 text-slate-300 hover:border-[#8B5CF6]/50 hover:text-violet-300"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteClick(event.id)}
                        aria-label={`Delete ${event.name}`}
                        className="rounded-lg border border-white/15 bg-[#17213A] p-1.5 text-slate-300 hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300"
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
