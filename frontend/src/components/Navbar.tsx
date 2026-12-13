import { useState } from "react";
import { CalendarDays, LogIn, LogOut, Menu, ShieldCheck, Ticket, UserPlus, X } from "lucide-react";
import { ActiveTab, User } from "../types";

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currentUser: User | null;
  bookingCount: number;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onLogout: () => void;
}

export function Navbar({
  activeTab,
  onTabChange,
  currentUser,
  bookingCount,
  onOpenLogin,
  onOpenRegister,
  onLogout,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (tab: ActiveTab) => {
    onTabChange(tab);
    setMobileMenuOpen(false);
  };

  const navButtonClass = (tab: ActiveTab) =>
    `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
      activeTab === tab
        ? "bg-indigo-600 text-white shadow-sm"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleNavClick("events")}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Ticket className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-lg font-bold tracking-tight text-slate-900">
              EventPass
            </span>
            <span className="block text-xs text-slate-500">Ticket Booking System</span>
          </div>
        </button>

        <nav className="hidden items-center gap-2 md:flex" aria-label="Primary">
          <button
            type="button"
            onClick={() => handleNavClick("events")}
            className={navButtonClass("events")}
          >
            <CalendarDays className="h-4 w-4" />
            Upcoming Events
          </button>

          <button
            type="button"
            onClick={() => handleNavClick("bookings")}
            className={navButtonClass("bookings")}
          >
            <Ticket className="h-4 w-4" />
            My Bookings
            {currentUser && bookingCount > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  activeTab === "bookings"
                    ? "bg-indigo-500 text-white"
                    : "bg-indigo-100 text-indigo-700"
                }`}
              >
                {bookingCount}
              </span>
            )}
          </button>

          {currentUser?.role === "ADMIN" && (
            <button
              type="button"
              onClick={() => handleNavClick("admin")}
              className={navButtonClass("admin")}
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Dashboard
            </button>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {currentUser ? (
            <>
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-900">{currentUser.name}</p>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-indigo-600">
                    {currentUser.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <LogIn className="h-4 w-4" />
                Login
              </button>
              <button
                type="button"
                onClick={onOpenRegister}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
              >
                <UserPlus className="h-4 w-4" />
                Register
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleNavClick("events")}
              className={navButtonClass("events")}
            >
              <CalendarDays className="h-4 w-4" />
              Upcoming Events
            </button>
            <button
              type="button"
              onClick={() => handleNavClick("bookings")}
              className={navButtonClass("bookings")}
            >
              <Ticket className="h-4 w-4" />
              My Bookings {currentUser && bookingCount > 0 ? `(${bookingCount})` : ""}
            </button>
            {currentUser?.role === "ADMIN" && (
              <button
                type="button"
                onClick={() => handleNavClick("admin")}
                className={navButtonClass("admin")}
              >
                <ShieldCheck className="h-4 w-4" />
                Admin Dashboard
              </button>
            )}

            <div className="mt-2 border-t border-slate-100 pt-3">
              {currentUser ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{currentUser.name}</p>
                    <p className="text-xs font-medium text-indigo-600">{currentUser.role}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenLogin();
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenRegister();
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white"
                  >
                    Register
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
