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
    <div className="space-y-14">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#11182B] via-[#17213A] to-[#0B1020] px-6 py-12 text-white shadow-2xl sm:px-10 sm:py-16 lg:px-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#8B5CF6]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-80 w-80 rounded-full bg-[#3B82F6]/20 blur-3xl"
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-violet-200">
              <Sparkles className="h-3.5 w-3.5 text-violet-300" />
              Live Event Discovery &amp; Instant Seat Reservation
            </span>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Unforgettable Live Events,{" "}
              <span className="bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] bg-clip-text text-transparent">
                Reserved in Seconds.
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Discover concerts, tech summits, sports finals, comedy nights, and hands-on
              workshops. Track live seat availability and manage your bookings in one seamless
              dark-mode dashboard.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onExploreEvents}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#8B5CF6]/25 transition-all hover:-translate-y-0.5 hover:brightness-110"
              >
                Explore Events
                <ArrowRight className="h-4 w-4" />
              </button>

              {currentUser ? (
                <button
                  type="button"
                  onClick={onViewBookings}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 backdrop-blur-xs transition-colors hover:bg-white/10 hover:text-white"
                >
                  <Ticket className="h-4 w-4 text-violet-300" />
                  My Bookings
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 backdrop-blur-xs transition-colors hover:bg-white/10 hover:text-white"
                >
                  Create Free Account
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-[#0B1020]/70 p-6 shadow-xl backdrop-blur-md">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                  Live Platform Snapshot
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live DB Sync
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-white/10 bg-[#17213A]/80 p-4">
                  <p className="text-xs text-slate-400">Upcoming Events</p>
                  <p className="mt-1 text-2xl font-extrabold text-white">
                    {isLoadingEvents ? "—" : events.length}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#17213A]/80 p-4">
                  <p className="text-xs text-slate-400">Seats Available</p>
                  <p className="mt-1 text-2xl font-extrabold text-blue-400">
                    {isLoadingEvents ? "—" : totalAvailableSeats}
                  </p>
                </div>
              </div>

              <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Atomic transactions prevent overbooking</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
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
            <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
              Curated From Live Schedule
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Featured Upcoming Events
            </h2>
          </div>

          <button
            type="button"
            onClick={onExploreEvents}
            className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-violet-300 transition-colors hover:text-violet-200 sm:self-auto"
          >
            View All Events
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {eventsError ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
            <span>{eventsError}</span>
            <button
              type="button"
              onClick={onRetryEvents}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-[#11182B] px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : isLoadingEvents ? (
          <div className="rounded-2xl border border-white/10 bg-[#11182B] p-10 text-center">
            <Loader2 className="mx-auto mb-3 h-7 w-7 animate-spin text-[#8B5CF6]" />
            <p className="text-sm font-medium text-slate-300">Loading featured events...</p>
          </div>
        ) : featuredEvents.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#11182B] p-10 text-center">
            <CalendarDays className="mx-auto mb-3 h-9 w-9 text-slate-500" />
            <h3 className="text-lg font-bold text-white">No upcoming events yet</h3>
            <p className="mt-1 text-sm text-slate-400">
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
          <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
            Why EventPass
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Built for Reliability &amp; Speed
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#17213A]/80 p-6 transition-all hover:border-[#8B5CF6]/40 hover:shadow-xl hover:shadow-[#8B5CF6]/10">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#8B5CF6]/15 text-violet-300 ring-1 ring-[#8B5CF6]/30">
              <Zap className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-white">Real-Time Availability</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Live seat counts update automatically on every booking and cancellation, so you
              always know what is available.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#17213A]/80 p-6 transition-all hover:border-[#3B82F6]/40 hover:shadow-xl hover:shadow-[#3B82F6]/10">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#3B82F6]/15 text-blue-300 ring-1 ring-[#3B82F6]/30">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-white">Zero Overbooking</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Backed by PostgreSQL transactions and atomic seat checks to ensure concurrent
              bookings never exceed venue capacity.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#17213A]/80 p-6 transition-all hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-500/10">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30">
              <Ticket className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-white">Flexible Cancellations</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Plans changed? Cancel eligible upcoming bookings from your dashboard and restore
              seats instantly.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
