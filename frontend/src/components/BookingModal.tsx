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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              {event.eventCode}
            </span>
            <h2 id="booking-modal-title" className="mt-1.5 text-xl font-bold text-slate-900">
              Confirm Ticket Booking
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close booking modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h3 className="font-bold text-slate-900">{event.name}</h3>
          <div className="mt-2 space-y-1.5 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-indigo-500" />
              <span>{formatEventDate(event.dateTime)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-indigo-500" />
              <span>{event.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Ticket className="h-4 w-4 text-indigo-500" />
              <span>{event.availableSeats} seats currently available</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="ticket-quantity" className="mb-2 block text-sm font-medium text-slate-700">
              Select Ticket Quantity
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleDecrement}
                disabled={tickets <= 1 || isSubmitting}
                aria-label="Decrease ticket quantity"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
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
                className="w-24 rounded-xl border border-slate-300 py-2 text-center text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
              />

              <button
                type="button"
                onClick={handleIncrement}
                disabled={tickets >= maxTickets || isSubmitting}
                aria-label="Increase ticket quantity"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Unit Price</span>
              <span>{formatCurrency(event.ticketPrice)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tickets</span>
              <span>× {tickets}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
              <span>Total Price</span>
              <span>{formatCurrency(totalPrice)}</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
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
