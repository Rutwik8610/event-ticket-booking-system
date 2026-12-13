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
    <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
      {event.availableSeats} seats left
    </span>
  );

  if (started) {
    statusBadge = (
      <span className="rounded-full bg-slate-500/20 px-2.5 py-1 text-xs font-semibold text-slate-300 ring-1 ring-white/10">
        Event Started
      </span>
    );
  } else if (soldOut) {
    statusBadge = (
      <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/30">
        Sold Out
      </span>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#17213A] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8B5CF6]/50 hover:shadow-xl hover:shadow-[#8B5CF6]/10">
      <div className="relative h-44 w-full overflow-hidden bg-[#11182B]">
        <img
          src={event.imageUrl}
          alt={event.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute right-3 top-3 rounded-lg border border-white/15 bg-[#0B1020]/80 px-2.5 py-1 text-xs font-semibold text-slate-100 backdrop-blur-xs">
          {event.eventCode}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="rounded-md bg-[#8B5CF6]/15 px-2.5 py-0.5 text-xs font-semibold text-violet-300 ring-1 ring-[#8B5CF6]/30">
            {event.category}
          </span>
          {statusBadge}
        </div>

        <h3 className="mb-3 line-clamp-2 text-lg font-bold text-white">{event.name}</h3>

        <div className="mb-4 space-y-2 text-sm text-slate-300">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-[#8B5CF6]" />
            <span>{formatEventDate(event.dateTime)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-[#3B82F6]" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-[#8B5CF6]" />
            <span>
              {event.availableSeats} / {event.totalSeats} seats available
            </span>
          </div>
        </div>

        <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-all ${
              soldOut || started
                ? "bg-slate-500"
                : "bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6]"
            }`}
            style={{ width: `${seatPercentage}%` }}
          />
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-4">
          <div>
            <span className="block text-xs text-slate-400">Ticket Price</span>
            <span className="text-xl font-bold text-white">
              {formatCurrency(event.ticketPrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={bookingDisabled}
            onClick={() => onBookClick(event)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
              bookingDisabled
                ? "cursor-not-allowed border border-white/10 bg-white/5 text-slate-500"
                : "bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] text-white shadow-md shadow-[#8B5CF6]/20 hover:brightness-110"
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
