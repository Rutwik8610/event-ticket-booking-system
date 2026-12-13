import { FormEvent, useState } from "react";
import { Calendar, CheckCircle2, MapPin, Minus, Plus, Ticket, X } from "lucide-react";
import { EventItem } from "../types";
import { formatCurrency, formatEventDate } from "../utils/formatters";

interface BookingModalProps {
  event: EventItem;
  onConfirmBooking: (eventId: string, tickets: number) => Promise<string | null>;
  onClose: () => void;
}

export function BookingModal({ event, onConfirmBooking, onClose }: BookingModalProps) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const maxTickets = event.availableSeats;
  const totalPrice = event.ticketPrice * tickets;

  const handleDecrement = () => {
    setTickets((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setTickets((prev) => Math.min(maxTickets, prev + 1));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (tickets < 1 || tickets > maxTickets) return;

    setError(null);
    setIsSubmitting(true);
    try {
      const err = await onConfirmBooking(event.id, tickets);
      if (err) {
        setError(err);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#11182B] p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-md bg-[#8B5CF6]/15 px-2.5 py-0.5 text-xs font-semibold text-violet-300 ring-1 ring-[#8B5CF6]/30">
              {event.eventCode}
            </span>
            <h2 id="booking-modal-title" className="mt-1.5 text-xl font-bold text-white">
              Confirm Ticket Booking
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close booking modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-5 rounded-xl border border-white/10 bg-[#17213A] p-4">
          <h3 className="font-bold text-white">{event.name}</h3>
          <div className="mt-2 space-y-1.5 text-sm text-slate-300">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#8B5CF6]" />
              <span>{formatEventDate(event.dateTime)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#3B82F6]" />
              <span>{event.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Ticket className="h-4 w-4 text-[#8B5CF6]" />
              <span>{event.availableSeats} seats currently available</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="ticket-quantity" className="mb-2 block text-sm font-medium text-slate-300">
              Select Ticket Quantity
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleDecrement}
                disabled={tickets <= 1 || isSubmitting}
                aria-label="Decrease ticket quantity"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#17213A] text-slate-200 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>

              <input
                id="ticket-quantity"
                type="number"
                min={1}
                max={maxTickets}
                disabled={isSubmitting}
                value={tickets}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isNaN(val)) {
                    setTickets(Math.max(1, Math.min(maxTickets, Math.floor(val))));
                  }
                }}
                className="w-24 rounded-xl border border-white/15 bg-[#0B1020] py-2 text-center text-base font-bold text-white focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25 disabled:opacity-60"
              />

              <button
                type="button"
                onClick={handleIncrement}
                disabled={tickets >= maxTickets || isSubmitting}
                aria-label="Increase ticket quantity"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#17213A] text-slate-200 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-white/10 bg-[#0B1020]/70 p-4 text-sm">
            <div className="flex justify-between text-slate-400">
              <span>Unit Price</span>
              <span className="text-slate-200">{formatCurrency(event.ticketPrice)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Tickets</span>
              <span className="text-slate-200">× {tickets}</span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-white">
              <span>Total Price</span>
              <span className="text-violet-300">{formatCurrency(totalPrice)}</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/25 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {isSubmitting ? "Confirming..." : "Confirm Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
