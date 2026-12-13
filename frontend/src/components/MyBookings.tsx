import { AlertCircle, Calendar, Loader2, LogIn, MapPin, RefreshCw, Ticket, XCircle } from "lucide-react";
import { BookingItem, EventItem, User } from "../types";
import { formatCurrency, formatEventDate, isEventStarted } from "../utils/formatters";

interface MyBookingsProps {
  currentUser: User | null;
  bookings: BookingItem[];
  events: EventItem[];
  isLoading: boolean;
  error: string | null;
  cancellingBookingId: string | null;
  onRetry: () => void;
  onCancelBooking: (bookingId: string) => Promise<void>;
  onOpenLogin: () => void;
  onBrowseEvents: () => void;
}

export function MyBookings({
  currentUser,
  bookings,
  events,
  isLoading,
  error,
  cancellingBookingId,
  onRetry,
  onCancelBooking,
  onOpenLogin,
  onBrowseEvents,
}: MyBookingsProps) {
  if (!currentUser) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <Ticket className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Sign in to view your bookings</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
          Log in with your account or register to see your reserved tickets and manage cancellations.
        </p>
        <button
          type="button"
          onClick={onOpenLogin}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <LogIn className="h-4 w-4" />
          Sign In
        </button>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-indigo-600" />
        <h2 className="text-lg font-bold text-slate-900">Loading your bookings...</h2>
        <p className="mt-1 text-sm text-slate-500">Fetching your reservations from the server.</p>
      </section>
    );
  }

  const userBookings = bookings
    .filter((b) => b.userId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">My Bookings</h2>
          <p className="text-sm text-slate-500">
            Manage your confirmed reservations and cancel eligible upcoming bookings.
          </p>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50"
          >
            Try Again
          </button>
        </div>
      )}

      {userBookings.length === 0 && !error ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Ticket className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">No bookings yet</h3>
          <p className="mt-2 text-sm text-slate-500">
            Explore upcoming events and reserve your tickets in seconds.
          </p>
          <button
            type="button"
            onClick={onBrowseEvents}
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            Browse Events
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {userBookings.map((booking) => {
            const event = booking.event ?? events.find((e) => e.id === booking.eventId);
            const started = event ? isEventStarted(event.dateTime) : true;
            const canCancel = booking.status === "CONFIRMED" && !started;
            const isCancelling = cancellingBookingId === booking.id;

            return (
              <article
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        booking.status === "CONFIRMED"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {booking.status}
                    </span>
                    {event && (
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                        {event.eventCode}
                      </span>
                    )}
                    <span className="text-xs text-slate-400">
                      Booked on {formatEventDate(booking.createdAt)}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">
                    {event ? event.name : "Event Removed"}
                  </h3>

                  {event && (
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-indigo-500" />
                        {formatEventDate(event.dateTime)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-indigo-500" />
                        {event.venue}
                      </span>
                    </div>
                  )}

                  {booking.cancelledAt && (
                    <p className="text-xs text-slate-500">
                      Cancelled on {formatEventDate(booking.cancelledAt)}
                    </p>
                  )}
                </div>

                <div className="flex flex-row items-center justify-between gap-5 border-t border-slate-100 pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="text-xs text-slate-500">
                      {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"} ×{" "}
                      {formatCurrency(booking.unitPrice)}
                    </p>
                    <p className="text-xl font-bold text-slate-900">
                      {formatCurrency(booking.totalPrice)}
                    </p>
                  </div>

                  {booking.status === "CONFIRMED" && (
                    <button
                      type="button"
                      disabled={!canCancel || isCancelling}
                      onClick={() => void onCancelBooking(booking.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                        canCancel && !isCancelling
                          ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                          : "cursor-not-allowed bg-slate-100 text-slate-400"
                      }`}
                    >
                      <XCircle className="h-4 w-4" />
                      {isCancelling ? "Cancelling..." : started ? "Event Started" : "Cancel Booking"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
