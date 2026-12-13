import { useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Info, Sparkles } from "lucide-react";
import { AdminDashboard } from "./components/AdminDashboard";
import { BookingModal } from "./components/BookingModal";
import { EventCard } from "./components/EventCard";
import { LoginForm } from "./components/LoginForm";
import { MyBookings } from "./components/MyBookings";
import { Navbar } from "./components/Navbar";
import { RegisterForm } from "./components/RegisterForm";
import { SearchFilter } from "./components/SearchFilter";
import {
  createEventCoverImage,
  EVENT_CATEGORIES,
  INITIAL_MOCK_BOOKINGS,
  INITIAL_MOCK_EVENTS,
  INITIAL_MOCK_USERS,
} from "./data/mockData";
import {
  ActiveTab,
  AuthModalMode,
  BookingItem,
  EventFormInput,
  EventItem,
  FilterState,
  MockUserRecord,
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
  Music: ["#4f46e5", "#9333ea"],
  Technology: ["#0284c7", "#0f766e"],
  Business: ["#1e293b", "#475569"],
  Arts: ["#db2777", "#ea580c"],
  Sports: ["#059669", "#0d9488"],
};

export function App() {
  const [users, setUsers] = useState<MockUserRecord[]>(INITIAL_MOCK_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [events, setEvents] = useState<EventItem[]>(INITIAL_MOCK_EVENTS);
  const [bookings, setBookings] = useState<BookingItem[]>(INITIAL_MOCK_BOOKINGS);

  const [activeTab, setActiveTab] = useState<ActiveTab>("events");
  const [authModal, setAuthModal] = useState<AuthModalMode>(null);
  const [bookingEvent, setBookingEvent] = useState<EventItem | null>(null);
  const [pendingBookingEventId, setPendingBookingEventId] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (message: string) => {
    setNotice(message);
  };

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

  const handleLogin = (email: string, password: string): string | null => {
    const matched = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!matched) {
      return "Invalid email or password.";
    }
    const { password: _pw, ...safeUser } = matched;
    setCurrentUser(safeUser);
    setAuthModal(null);
    showNotice(`Signed in as ${safeUser.name} (${safeUser.role}).`);

    if (pendingBookingEventId) {
      const target = events.find((e) => e.id === pendingBookingEventId) ?? null;
      setPendingBookingEventId(null);
      if (target && target.availableSeats > 0 && !isEventStarted(target.dateTime)) {
        setBookingEvent(target);
      }
    }
    return null;
  };

  const handleRegister = (name: string, email: string, password: string): string | null => {
    const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return "An account with this email already exists.";
    }
    const newUserRecord: MockUserRecord = {
      id: `user-${Date.now()}`,
      name,
      email,
      password,
      role: "USER",
    };
    setUsers((prev) => [...prev, newUserRecord]);
    const { password: _pw, ...safeUser } = newUserRecord;
    setCurrentUser(safeUser);
    setAuthModal(null);
    showNotice(`Account created! Welcome, ${safeUser.name}.`);

    if (pendingBookingEventId) {
      const target = events.find((e) => e.id === pendingBookingEventId) ?? null;
      setPendingBookingEventId(null);
      if (target && target.availableSeats > 0 && !isEventStarted(target.dateTime)) {
        setBookingEvent(target);
      }
    }
    return null;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setBookingEvent(null);
    if (activeTab === "admin") {
      setActiveTab("events");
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

  const handleConfirmBooking = (eventId: string, tickets: number) => {
    if (!currentUser) return;
    const targetEvent = events.find((e) => e.id === eventId);
    if (!targetEvent || targetEvent.availableSeats < tickets || isEventStarted(targetEvent.dateTime)) {
      return;
    }

    const newBooking: BookingItem = {
      id: `bkg-${Date.now()}`,
      userId: currentUser.id,
      eventId: targetEvent.id,
      tickets,
      unitPrice: targetEvent.ticketPrice,
      totalPrice: Number((targetEvent.ticketPrice * tickets).toFixed(2)),
      status: "CONFIRMED",
      createdAt: new Date().toISOString(),
      cancelledAt: null,
    };

    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId ? { ...e, availableSeats: e.availableSeats - tickets } : e
      )
    );
    setBookings((prev) => [newBooking, ...prev]);
    setBookingEvent(null);
    showNotice(`Confirmed ${tickets} ${tickets === 1 ? "ticket" : "tickets"} for "${targetEvent.name}".`);
  };

  const handleCancelBooking = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target || target.status !== "CONFIRMED") return;
    const event = events.find((e) => e.id === target.eventId);
    if (event && isEventStarted(event.dateTime)) return;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, status: "CANCELLED", cancelledAt: new Date().toISOString() }
          : b
      )
    );
    if (event) {
      setEvents((prev) =>
        prev.map((e) =>
          e.id === event.id
            ? { ...e, availableSeats: Math.min(e.totalSeats, e.availableSeats + target.tickets) }
            : e
        )
      );
    }
    showNotice(`Booking cancelled${event ? ` for "${event.name}"` : ""}. Seats restored.`);
  };

  const handleAddEvent = (input: EventFormInput): string | null => {
    const duplicate = events.some(
      (e) => e.eventCode.toUpperCase() === input.eventCode.toUpperCase()
    );
    if (duplicate) {
      return `Event code "${input.eventCode}" already exists.`;
    }
    const [fromColor, toColor] = CATEGORY_GRADIENTS[input.category] ?? ["#4f46e5", "#7c3aed"];
    const newEvent: EventItem = {
      id: `evt-${Date.now()}`,
      eventCode: input.eventCode,
      name: input.name,
      venue: input.venue,
      category: input.category,
      dateTime: input.dateTime,
      ticketPrice: input.ticketPrice,
      totalSeats: input.totalSeats,
      availableSeats: input.totalSeats,
      imageUrl: createEventCoverImage(input.name, input.category, fromColor, toColor),
    };
    setEvents((prev) => [...prev, newEvent]);
    showNotice(`Created event "${newEvent.name}" (${newEvent.eventCode}).`);
    return null;
  };

  const handleUpdateEvent = (eventId: string, input: EventFormInput): string | null => {
    const duplicate = events.some(
      (e) => e.id !== eventId && e.eventCode.toUpperCase() === input.eventCode.toUpperCase()
    );
    if (duplicate) {
      return `Event code "${input.eventCode}" is already used by another event.`;
    }

    const existing = events.find((e) => e.id === eventId);
    if (!existing) return "Event not found.";

    const bookedSeats = existing.totalSeats - existing.availableSeats;
    if (input.totalSeats < bookedSeats) {
      return `Total seats cannot be less than already booked seats (${bookedSeats}).`;
    }

    const [fromColor, toColor] = CATEGORY_GRADIENTS[input.category] ?? ["#4f46e5", "#7c3aed"];
    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId
          ? {
              ...e,
              eventCode: input.eventCode,
              name: input.name,
              venue: input.venue,
              category: input.category,
              dateTime: input.dateTime,
              ticketPrice: input.ticketPrice,
              totalSeats: input.totalSeats,
              availableSeats: input.totalSeats - bookedSeats,
              imageUrl: createEventCoverImage(input.name, input.category, fromColor, toColor),
            }
          : e
      )
    );
    showNotice(`Updated event "${input.name}".`);
    return null;
  };

  const handleDeleteEvent = (eventId: string) => {
    const target = events.find((e) => e.id === eventId);
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    showNotice(`Deleted event${target ? ` "${target.name}"` : ""}.`);
  };

  const handleAddSeats = (eventId: string, seatsToAdd: number) => {
    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId
          ? {
              ...e,
              totalSeats: e.totalSeats + seatsToAdd,
              availableSeats: e.availableSeats + seatsToAdd,
            }
          : e
      )
    );
    showNotice(`Added ${seatsToAdd} seats.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currentUser={currentUser}
        bookingCount={userBookingCount}
        onOpenLogin={() => setAuthModal("login")}
        onOpenRegister={() => setAuthModal("register")}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {notice && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeTab === "events" && (
          <div className="space-y-6">
            <section className="rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 p-6 text-white shadow-sm sm:p-8">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">
                    <Sparkles className="h-3.5 w-3.5" />
                    Live Event Discovery
                  </span>
                  <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                    Discover &amp; Book Upcoming Events
                  </h1>
                  <p className="mt-2 text-sm text-indigo-100 sm:text-base">
                    Browse concerts, tech summits, workshops, and sports finals. Reserve seats
                    instantly with real-time availability tracking.
                  </p>
                </div>

                {!currentUser && (
                  <div className="flex shrink-0 flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAuthModal("login")}
                      className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm hover:bg-indigo-50"
                    >
                      Sign In to Book
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthModal("register")}
                      className="rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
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

            {filteredEvents.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                <CalendarDays className="mx-auto mb-3 h-10 w-10 text-slate-400" />
                <h2 className="text-lg font-bold text-slate-900">No matching events</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Try adjusting your search keywords, category, date range, or price filters.
                </p>
                <button
                  type="button"
                  onClick={() => setFilters(INITIAL_FILTERS)}
                  className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEvents.map((event) => (
                  <EventCard key={event.id} event={event} onBookClick={handleBookClick} />
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
              <Info className="h-4 w-4 shrink-0 text-indigo-500" />
              <span>
                Frontend demonstration mode: using mock event data and mock authentication. Sold-out
                and already-started events have booking disabled.
              </span>
            </div>
          </div>
        )}

        {activeTab === "bookings" && (
          <MyBookings
            currentUser={currentUser}
            bookings={bookings}
            events={events}
            onCancelBooking={handleCancelBooking}
            onOpenLogin={() => setAuthModal("login")}
            onBrowseEvents={() => setActiveTab("events")}
          />
        )}

        {activeTab === "admin" && currentUser?.role === "ADMIN" && (
          <AdminDashboard
            events={events}
            bookings={bookings}
            onAddEvent={handleAddEvent}
            onUpdateEvent={handleUpdateEvent}
            onDeleteEvent={handleDeleteEvent}
            onAddSeats={handleAddSeats}
          />
        )}
      </main>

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
