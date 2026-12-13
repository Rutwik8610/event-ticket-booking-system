import { Calendar, MapPin, Ticket, Users } from "lucide-react";
import { EventItem } from "../types";
import { formatCurrency, formatEventDate, isEventStarted } from "../utils/formatters";

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
}

export function EventCard({ event, onBookClick }: EventCardProps) {
  const soldOut = event.availableSeats <= 0;
  const started = isEventStarted(event.dateTime);
  const bookingDisabled = soldOut || started;

  const seatPercentage =
    event.totalSeats > 0
      ? Math.round((event.availableSeats / event.totalSeats) * 100)
      : 0;

  let statusBadge = (
    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
      {event.availableSeats} seats left
    </span>
  );

  if (started) {
    statusBadge = (
      <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">
        Event Started
      </span>
    );
  } else if (soldOut) {
    statusBadge = (
      <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700">
        Sold Out
      </span>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
        <img
          src={event.imageUrl}
          alt={event.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute right-3 top-3 rounded-lg bg-slate-900/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
          {event.eventCode}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
            {event.category}
          </span>
          {statusBadge}
        </div>

        <h3 className="mb-3 line-clamp-2 text-lg font-bold text-slate-900">{event.name}</h3>

        <div className="mb-4 space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-indigo-500" />
            <span>{formatEventDate(event.dateTime)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-indigo-500" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-indigo-500" />
            <span>
              {event.availableSeats} / {event.totalSeats} seats available
            </span>
          </div>
        </div>

        <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${
              soldOut || started ? "bg-slate-400" : "bg-indigo-600"
            }`}
            style={{ width: `${seatPercentage}%` }}
          />
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <span className="block text-xs text-slate-500">Ticket Price</span>
            <span className="text-xl font-bold text-slate-900">
              {formatCurrency(event.ticketPrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={bookingDisabled}
            onClick={() => onBookClick(event)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
              bookingDisabled
                ? "cursor-not-allowed bg-slate-100 text-slate-400"
                : "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700"
            }`}
          >
            <Ticket className="h-4 w-4" />
            {started ? "Started" : soldOut ? "Sold Out" : "Book Tickets"}
          </button>
        </div>
      </div>
    </article>
  );
}
