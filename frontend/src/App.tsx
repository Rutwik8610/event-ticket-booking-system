import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CalendarDays, Loader2, Sparkles } from "lucide-react";
import { AdminDashboard } from "./components/AdminDashboard";
import { BookingModal } from "./components/BookingModal";
import { EventCard } from "./components/EventCard";
import { Footer } from "./components/Footer";
import { HomePage } from "./components/HomePage";
import { LoginForm } from "./components/LoginForm";
import { MyBookings } from "./components/MyBookings";
import { Navbar } from "./components/Navbar";
import { RegisterForm } from "./components/RegisterForm";
import { SearchFilter } from "./components/SearchFilter";
import { ToastContainer, ToastItem, ToastType } from "./components/ToastContainer";
import { createEventCoverImage, EVENT_CATEGORIES } from "./data/mockData";
import { ApiError } from "./services/apiClient";
import { authService, getStoredUser } from "./services/authService";
import { ApiBookingWithEvent, bookingService } from "./services/bookingService";
import { ApiEvent, eventService } from "./services/eventService";
import {
  ActiveTab,
  AuthModalMode,
  BookingItem,
  EventFormInput,
  EventItem,
  FilterState,
  User,
} from "./types";
import { isEventStarted } from "./utils/formatters";

const INITIAL_FILTERS: FilterState = {
  search: "",
  category: "ALL",
  startDate: "",
  endDate: "",
  minPrice: "",
  maxPrice: "",
};

const CATEGORY_GRADIENTS: Record<string, [string, string]> = {
  Music: ["#8B5CF6", "#3B82F6"],
  Technology: ["#3B82F6", "#06B6D4"],
  Sports: ["#10B981", "#3B82F6"],
  Comedy: ["#EC4899", "#8B5CF6"],
  Workshop: ["#6366F1", "#8B5CF6"],
  Business: ["#1E293B", "#3B82F6"],
  Arts: ["#DB2777", "#EA580C"],
};

export function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => getStoredUser());
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [eventsError, setEventsError] = useState<string | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [authModal, setAuthModal] = useState<AuthModalMode>(null);
  const [bookingEvent, setBookingEvent] = useState<EventItem | null>(null);
  const [pendingBookingEventId, setPendingBookingEventId] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const existingTimer = toastTimersRef.current.get(id);
    if (existingTimer) {
      window.clearTimeout(existingTimer);
      toastTimersRef.current.delete(id);
    }

    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isExiting: true } : t))
    );

    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 300);
  }, []);

  const addToast = useCallback(
    (payload: { type: ToastType; title: string; message: string; detail?: string }) => {
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      setToasts((prev) => [
        ...prev.filter((t) => !(t.title === payload.title && t.message === payload.message && !t.isExiting)),
        { id, ...payload },
      ]);

      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, 4000);
      toastTimersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const showNotice = (message: string) => {
    addToast({
      type: "success",
      title: "Notification",
      message,
    });
  };

  const mapApiEvent = (e: ApiEvent): EventItem => {
    const [fromColor, toColor] = CATEGORY_GRADIENTS[e.category] ?? ["#4f46e5", "#7c3aed"];
    return {
      id: e.id,
      eventCode: e.eventCode,
      name: e.name,
      venue: e.venue,
      category: e.category,
      dateTime: e.dateTime,
      ticketPrice: Number(e.ticketPrice),
      totalSeats: e.totalSeats,
      availableSeats: e.availableSeats,
      imageUrl: createEventCoverImage(e.name, e.category, fromColor, toColor),
    };
  };

  const loadEvents = useCallback(async () => {
    setIsLoadingEvents(true);
    setEventsError(null);
    try {
      const { events: apiEvents } = await eventService.getEvents();
      setEvents(apiEvents.map(mapApiEvent));
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to load events.";
      setEventsError(message);
    } finally {
      setIsLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const mapApiBooking = (b: ApiBookingWithEvent): BookingItem => ({
    id: b.id,
    userId: b.userId,
    eventId: b.eventId,
    tickets: b.tickets,
    unitPrice: Number(b.unitPrice),
    totalPrice: Number(b.totalPrice),
    status: b.status,
    createdAt: b.createdAt,
    cancelledAt: b.cancelledAt,
    event: b.event
      ? {
          id: b.event.id,
          eventCode: b.event.eventCode,
          name: b.event.name,
          venue: b.event.venue,
          category: b.event.category,
          dateTime: b.event.dateTime,
          ticketPrice: Number(b.event.ticketPrice),
          totalSeats: b.event.totalSeats,
          availableSeats: b.event.availableSeats,
        }
      : undefined,
  });

  const loadMyBookings = useCallback(async () => {
    setIsLoadingBookings(true);
    setBookingsError(null);
    try {
      const { bookings: apiBookings } = await bookingService.getMyBookings();
      setBookings(apiBookings.map(mapApiBooking));
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to load your bookings.";
      setBookingsError(message);
    } finally {
      setIsLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      void loadMyBookings();
    } else {
      setBookings([]);
      setBookingsError(null);
    }
  }, [currentUser, loadMyBookings]);

  const filteredEvents = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    const minP = filters.minPrice !== "" ? Number(filters.minPrice) : null;
    const maxP = filters.maxPrice !== "" ? Number(filters.maxPrice) : null;
    const startMs = filters.startDate ? new Date(`${filters.startDate}T00:00:00`).getTime() : null;
    const endMs = filters.endDate ? new Date(`${filters.endDate}T23:59:59`).getTime() : null;

    return events
      .filter((event) => {
        if (
          query &&
          !event.name.toLowerCase().includes(query) &&
          !event.venue.toLowerCase().includes(query)
        ) {
          return false;
        }
        if (filters.category !== "ALL" && event.category !== filters.category) {
          return false;
        }
        const eventMs = new Date(event.dateTime).getTime();
        if (startMs !== null && eventMs < startMs) return false;
        if (endMs !== null && eventMs > endMs) return false;
        if (minP !== null && !Number.isNaN(minP) && event.ticketPrice < minP) return false;
        if (maxP !== null && !Number.isNaN(maxP) && event.ticketPrice > maxP) return false;
        return true;
      })
      .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
  }, [events, filters]);

  const userBookingCount = useMemo(() => {
    if (!currentUser) return 0;
    return bookings.filter((b) => b.userId === currentUser.id && b.status === "CONFIRMED").length;
  }, [bookings, currentUser]);

  const openPendingBookingIfEligible = () => {
    if (!pendingBookingEventId) return;
    const target = events.find((e) => e.id === pendingBookingEventId) ?? null;
    setPendingBookingEventId(null);
    if (target && target.availableSeats > 0 && !isEventStarted(target.dateTime)) {
      setBookingEvent(target);
    }
  };

  const handleTabChange = (tab: ActiveTab) => {
    if (tab === "admin" && currentUser?.role !== "ADMIN") {
      setActiveTab("events");
      showNotice("Admin privileges are required to access the Admin Dashboard.");
      return;
    }
    setActiveTab(tab);
  };

  const handleLogin = async (email: string, password: string): Promise<string | null> => {
    try {
      const { user } = await authService.login({ email, password });
      const authenticatedUser: User = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
      setCurrentUser(authenticatedUser);
      setAuthModal(null);
      showNotice(`Signed in as ${authenticatedUser.name} (${authenticatedUser.role}).`);

      if (pendingBookingEventId) {
        openPendingBookingIfEligible();
      } else {
        setActiveTab(authenticatedUser.role === "ADMIN" ? "admin" : "events");
      }
      return null;
    } catch (err) {
      if (err instanceof ApiError) {
        return err.message;
      }
      console.error("[Login Error]", err);
      return err instanceof Error
        ? err.message
        : "Unable to sign in. Please ensure the backend server is running.";
    }
  };

  const handleRegister = async (
    name: string,
    email: string,
    password: string
  ): Promise<string | null> => {
    try {
      await authService.register({ name, email, password });
      const { user } = await authService.login({ email, password });
      const authenticatedUser: User = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
      setCurrentUser(authenticatedUser);
      setAuthModal(null);
      setActiveTab("events");
      showNotice(`Account created! Welcome, ${authenticatedUser.name}.`);
      openPendingBookingIfEligible();
      return null;
    } catch (err) {
      if (err instanceof ApiError) {
        return err.message;
      }
      console.error("[Register Error]", err);
      return err instanceof Error
        ? err.message
        : "Unable to register. Please ensure the backend server is running.";
    }
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setBookingEvent(null);
    if (activeTab === "admin") {
      setActiveTab("home");
    }
    showNotice("You have been logged out.");
  };

  const handleBookClick = (event: EventItem) => {
    if (event.availableSeats <= 0 || isEventStarted(event.dateTime)) return;
    if (!currentUser) {
      setPendingBookingEventId(event.id);
      setAuthModal("login");
      return;
    }
    setBookingEvent(event);
  };

  const handleConfirmBooking = async (
    eventId: string,
    tickets: number
  ): Promise<string | null> => {
    if (!currentUser) return "Please sign in to book tickets.";
    const targetEvent = events.find((e) => e.id === eventId);

    try {
      await bookingService.createBooking({ eventId, tickets });
      setEvents((prev) =>
        prev.map((e) =>
          e.id === eventId
            ? { ...e, availableSeats: Math.max(0, e.availableSeats - tickets) }
            : e
        )
      );
      await loadMyBookings();
      setBookingEvent(null);
      addToast({
        type: "success",
        title: "Booking Successful!",
        message: "Your tickets have been booked successfully.",
        detail: targetEvent
          ? `${tickets} ${tickets === 1 ? "ticket" : "tickets"} • ${targetEvent.name}`
          : undefined,
      });
      return null;
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to complete booking.";
      addToast({
        type: "error",
        title: "Booking Failed",
        message,
      });
      return message;
    }
  };

  const handleCancelBooking = async (bookingId: string): Promise<void> => {
    const target = bookings.find((b) => b.id === bookingId);
    setCancellingBookingId(bookingId);
    setBookingsError(null);

    try {
      await bookingService.cancelBooking(bookingId);
      if (target) {
        setEvents((prev) =>
          prev.map((e) =>
            e.id === target.eventId
              ? { ...e, availableSeats: Math.min(e.totalSeats, e.availableSeats + target.tickets) }
              : e
          )
        );
      }
      await loadMyBookings();
      const eventName = target?.event?.name ?? events.find((e) => e.id === target?.eventId)?.name;
      addToast({
        type: "success",
        title: "Cancellation Successful!",
        message: "Your booking has been cancelled successfully.",
        detail: eventName ? `${eventName} • Seats restored` : undefined,
      });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to cancel booking.";
      setBookingsError(message);
      addToast({
        type: "error",
        title: "Cancellation Failed",
        message,
      });
    } finally {
      setCancellingBookingId(null);
    }
  };

  const handleAddEvent = async (input: EventFormInput): Promise<string | null> => {
    if (currentUser?.role !== "ADMIN") return "Admin privileges required.";
    try {
      const { event } = await eventService.createEvent({
        eventCode: input.eventCode,
        name: input.name,
        venue: input.venue,
        category: input.category,
        dateTime: input.dateTime,
        ticketPrice: input.ticketPrice,
        totalSeats: input.totalSeats,
      });
      await loadEvents();
      showNotice(`Created event "${event.name}" (${event.eventCode}).`);
      return null;
    } catch (err) {
      if (err instanceof ApiError) return err.message;
      return err instanceof Error ? err.message : "Failed to create event.";
    }
  };

  const handleUpdateEvent = async (
    eventId: string,
    input: EventFormInput
  ): Promise<string | null> => {
    if (currentUser?.role !== "ADMIN") return "Admin privileges required.";
    try {
      const { event } = await eventService.updateEvent(eventId, {
        eventCode: input.eventCode,
        name: input.name,
        venue: input.venue,
        category: input.category,
        dateTime: input.dateTime,
        ticketPrice: input.ticketPrice,
        totalSeats: input.totalSeats,
      });
      await loadEvents();
      showNotice(`Updated event "${event.name}".`);
      return null;
    } catch (err) {
      if (err instanceof ApiError) return err.message;
      return err instanceof Error ? err.message : "Failed to update event.";
    }
  };

  const handleDeleteEvent = async (eventId: string): Promise<string | null> => {
    if (currentUser?.role !== "ADMIN") return "Admin privileges required.";
    const target = events.find((e) => e.id === eventId);
    try {
      await eventService.deleteEvent(eventId);
      await loadEvents();
      showNotice(`Deleted event${target ? ` "${target.name}"` : ""}.`);
      return null;
    } catch (err) {
      if (err instanceof ApiError) return err.message;
      return err instanceof Error ? err.message : "Failed to delete event.";
    }
  };

  const handleAddSeats = async (
    eventId: string,
    seatsToAdd: number
  ): Promise<string | null> => {
    if (currentUser?.role !== "ADMIN") return "Admin privileges required.";
    try {
      await eventService.addEventSeats(eventId, seatsToAdd);
      await loadEvents();
      showNotice(`Added ${seatsToAdd} seats.`);
      return null;
    } catch (err) {
      if (err instanceof ApiError) return err.message;
      return err instanceof Error ? err.message : "Failed to add seats.";
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#0B1020] text-[#F8FAFC]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-0 -z-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#8B5CF6]/10 blur-[120px]"
      />

      <Navbar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        currentUser={currentUser}
        bookingCount={userBookingCount}
        onOpenLogin={() => setAuthModal("login")}
        onOpenRegister={() => setAuthModal("register")}
        onLogout={handleLogout}
      />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">

        {activeTab === "home" && (
          <HomePage
            currentUser={currentUser}
            events={events}
            isLoadingEvents={isLoadingEvents}
            eventsError={eventsError}
            onExploreEvents={() => handleTabChange("events")}
            onViewBookings={() => handleTabChange("bookings")}
            onOpenRegister={() => setAuthModal("register")}
            onBookClick={handleBookClick}
            onRetryEvents={() => void loadEvents()}
          />
        )}

        {activeTab === "events" && (
          <div className="space-y-6">
            <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-[#11182B] via-[#17213A] to-[#11182B] p-6 text-white shadow-xl sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none -right-16 -top-16 absolute h-56 w-56 rounded-full bg-[#8B5CF6]/20 blur-3xl"
              />
              <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 px-3 py-1 text-xs font-semibold tracking-wide text-violet-200">
                    <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                    Live Event Discovery
                  </span>
                  <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    Discover &amp; Book Upcoming Events
                  </h1>
                  <p className="mt-2 text-sm text-slate-300 sm:text-base">
                    Browse concerts, tech summits, workshops, and sports finals. Reserve seats
                    instantly with real-time availability tracking.
                  </p>
                </div>

                {!currentUser && (
                  <div className="flex shrink-0 flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAuthModal("login")}
                      className="rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/25 hover:brightness-110"
                    >
                      Sign In to Book
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthModal("register")}
                      className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
                    >
                      Create Account
                    </button>
                  </div>
                )}
              </div>
            </section>

            <SearchFilter
              filters={filters}
              categories={EVENT_CATEGORIES}
              onFilterChange={(updated) => setFilters((prev) => ({ ...prev, ...updated }))}
              onReset={() => setFilters(INITIAL_FILTERS)}
              resultCount={filteredEvents.length}
            />

            {eventsError && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{eventsError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void loadEvents()}
                  className="rounded-lg border border-rose-500/30 bg-[#11182B] px-3 py-1 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
                >
                  Retry
                </button>
              </div>
            )}

            {isLoadingEvents ? (
              <div className="rounded-2xl border border-white/10 bg-[#11182B] p-12 text-center shadow-lg">
                <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-[#8B5CF6]" />
                <h2 className="text-lg font-bold text-white">Loading upcoming events...</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Fetching live event availability from the server.
                </p>
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#17213A] p-12 text-center shadow-lg">
                <CalendarDays className="mx-auto mb-3 h-10 w-10 text-slate-500" />
                <h2 className="text-lg font-bold text-white">No upcoming events found</h2>
                <p className="mt-1 text-sm text-slate-400">
                  {events.length === 0
                    ? "No upcoming events are currently scheduled. An administrator can add events from the Admin Dashboard."
                    : "Try adjusting your search keywords, category, date range, or price filters."}
                </p>
                {events.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFilters(INITIAL_FILTERS)}
                    className="mt-4 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/20 hover:brightness-110"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEvents.map((event) => (
                  <EventCard key={event.id} event={event} onBookClick={handleBookClick} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "bookings" && (
          <MyBookings
            currentUser={currentUser}
            bookings={bookings}
            events={events}
            isLoading={isLoadingBookings}
            error={bookingsError}
            cancellingBookingId={cancellingBookingId}
            onRetry={() => void loadMyBookings()}
            onCancelBooking={handleCancelBooking}
            onOpenLogin={() => setAuthModal("login")}
            onBrowseEvents={() => setActiveTab("events")}
          />
        )}

        {activeTab === "admin" &&
          (currentUser?.role === "ADMIN" ? (
            <AdminDashboard
              events={events}
              bookings={bookings}
              onAddEvent={handleAddEvent}
              onUpdateEvent={handleUpdateEvent}
              onDeleteEvent={handleDeleteEvent}
              onAddSeats={handleAddSeats}
            />
          ) : (
            <section className="rounded-2xl border border-rose-500/30 bg-[#17213A] p-8 text-center shadow-lg">
              <h2 className="text-xl font-bold text-white">Access Restricted</h2>
              <p className="mt-2 text-sm text-slate-400">
                Administrator privileges are required to view this dashboard.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("events")}
                className="mt-4 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] px-4 py-2 text-sm font-semibold text-white hover:brightness-110"
              >
                Back to Upcoming Events
              </button>
            </section>
          ))}
      </main>

      <Footer onTabChange={handleTabChange} />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {authModal === "login" && (
        <LoginForm
          onLogin={handleLogin}
          onSwitchToRegister={() => setAuthModal("register")}
          onClose={() => {
            setAuthModal(null);
            setPendingBookingEventId(null);
          }}
        />
      )}

      {authModal === "register" && (
        <RegisterForm
          onRegister={handleRegister}
          onSwitchToLogin={() => setAuthModal("login")}
          onClose={() => {
            setAuthModal(null);
            setPendingBookingEventId(null);
          }}
        />
      )}

      {bookingEvent && (
        <BookingModal
          event={bookingEvent}
          onConfirmBooking={handleConfirmBooking}
          onClose={() => setBookingEvent(null)}
        />
      )}
    </div>
  );
}

export default App;
