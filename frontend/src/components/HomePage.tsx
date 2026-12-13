import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Ticket,
  Zap,
} from "lucide-react";
import { EventItem, User } from "../types";
import { EventCard } from "./EventCard";

interface HomePageProps {
  currentUser: User | null;
  events: EventItem[];
  isLoadingEvents: boolean;
  eventsError: string | null;
  onExploreEvents: () => void;
  onViewBookings: () => void;
  onOpenRegister: () => void;
  onBookClick: (event: EventItem) => void;
  onRetryEvents: () => void;
}

export function HomePage({
  currentUser,
  events,
  isLoadingEvents,
  eventsError,
  onExploreEvents,
  onViewBookings,
  onOpenRegister,
  onBookClick,
  onRetryEvents,
}: HomePageProps) {
  const featuredEvents = events.slice(0, 3);
  const totalAvailableSeats = events.reduce((sum, event) => sum + event.availableSeats, 0);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-900 px-6 py-12 text-white shadow-lg sm:px-10 sm:py-16 lg:px-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl"
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-indigo-100 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Live Event Discovery &amp; Instant Seat Reservation
            </span>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Unforgettable Live Events, Reserved in Seconds.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-indigo-100/90 sm:text-lg">
              Discover concerts, tech summits, sports finals, comedy nights, and hands-on
              workshops. Track live seat availability and manage your bookings in one seamless
              dashboard.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onExploreEvents}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-950 shadow-md transition-all hover:-translate-y-0.5 hover:bg-indigo-50"
              >
                Explore Events
                <ArrowRight className="h-4 w-4" />
              </button>

              {currentUser ? (
                <button
                  type="button"
                  onClick={onViewBookings}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
                >
                  <Ticket className="h-4 w-4" />
                  My Bookings
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
                >
                  Create Free Account
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                Live Platform Snapshot
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-xs text-indigo-200">Upcoming Events</p>
                  <p className="mt-1 text-2xl font-extrabold text-white">
                    {isLoadingEvents ? "—" : events.length}
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-xs text-indigo-200">Seats Available</p>
                  <p className="mt-1 text-2xl font-extrabold text-emerald-300">
                    {isLoadingEvents ? "—" : totalAvailableSeats}
                  </p>
                </div>
              </div>
              <ul className="mt-5 space-y-2.5 text-sm text-indigo-100">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  <span>Atomic transactions prevent overbooking</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  <span>Instant seat restoration on cancellation</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Upcoming Events */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Curated From Live Schedule
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Featured Upcoming Events
            </h2>
          </div>

          <button
            type="button"
            onClick={onExploreEvents}
            className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-700 sm:self-auto"
          >
            View All Events
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {eventsError ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            <span>{eventsError}</span>
            <button
              type="button"
              onClick={onRetryEvents}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : isLoadingEvents ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
            <Loader2 className="mx-auto mb-3 h-7 w-7 animate-spin text-indigo-600" />
            <p className="text-sm font-medium text-slate-600">Loading featured events...</p>
          </div>
        ) : featuredEvents.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
            <CalendarDays className="mx-auto mb-3 h-9 w-9 text-slate-400" />
            <h3 className="text-lg font-bold text-slate-900">No upcoming events yet</h3>
            <p className="mt-1 text-sm text-slate-500">
              Check back soon or sign in as an administrator to publish new events.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredEvents.map((event) => (
              <EventCard key={event.id} event={event} onBookClick={onBookClick} />
            ))}
          </div>
        )}
      </section>

      {/* Platform Benefits */}
      <section className="space-y-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Why EventPass
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Built for Reliability &amp; Speed
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Zap className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Real-Time Availability</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Live seat counts update automatically on every booking and cancellation, so you
              always know what is available.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Zero Overbooking</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Backed by PostgreSQL transactions and atomic seat checks to ensure concurrent
              bookings never exceed venue capacity.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Ticket className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Flexible Cancellations</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Plans changed? Cancel eligible upcoming bookings from your dashboard and restore
              seats instantly.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
