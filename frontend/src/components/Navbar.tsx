import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  Home,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  Ticket,
  User as UserIcon,
  UserPlus,
  X,
} from "lucide-react";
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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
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
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleNavClick = (tab: ActiveTab) => {
    onTabChange(tab);
    setMobileMenuOpen(false);
    setProfileOpen(false);
  };

  const navButtonClass = (tab: ActiveTab) =>
    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
      activeTab === tab
        ? "bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] text-white shadow-lg shadow-[#8B5CF6]/20"
        : "text-slate-300 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B1020]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleNavClick("home")}
          className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-90"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#3B82F6] text-white shadow-lg shadow-[#8B5CF6]/25">
            <Ticket className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-lg font-bold tracking-tight text-white">EventPass</span>
            <span className="block text-[11px] font-medium text-slate-400">
              Live Event Ticketing
            </span>
          </div>
        </button>

        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Primary">
          <button
            type="button"
            onClick={() => handleNavClick("home")}
            className={navButtonClass("home")}
          >
            <Home className="h-4 w-4" />
            Home
          </button>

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
                    ? "bg-white/20 text-white"
                    : "bg-[#8B5CF6]/20 text-violet-200"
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

        <div className="hidden items-center gap-2.5 md:flex">
          {currentUser ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#11182B] px-2.5 py-1.5 shadow-sm transition-colors hover:border-[#8B5CF6]/50 hover:bg-[#17213A]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#8B5CF6] to-[#3B82F6] text-xs font-bold text-white">
                  {getInitials(currentUser.name)}
                </span>
                <div className="text-left">
                  <p className="max-w-[130px] truncate text-xs font-semibold text-white">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                    {currentUser.role}
                  </p>
                </div>
                <ChevronDown
                  className={`h-4 w-4 text-slate-400 transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-white/10 bg-[#11182B] p-2 shadow-2xl ring-1 ring-black/40"
                >
                  <div className="border-b border-white/10 px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#8B5CF6]/20 text-xs font-bold text-violet-300">
                        <UserIcon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {currentUser.name}
                        </p>
                        <p className="truncate text-xs text-slate-400">{currentUser.email}</p>
                      </div>
                    </div>
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-violet-300 ring-1 ring-[#8B5CF6]/30">
                      Role: {currentUser.role}
                    </span>
                  </div>

                  <div className="py-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleNavClick("bookings")}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-200 transition-colors hover:bg-white/5 hover:text-white"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Ticket className="h-4 w-4 text-[#8B5CF6]" />
                        My Bookings
                      </span>
                      {bookingCount > 0 && (
                        <span className="rounded-full bg-[#8B5CF6]/20 px-2 py-0.5 text-xs font-semibold text-violet-200">
                          {bookingCount}
                        </span>
                      )}
                    </button>

                    {currentUser.role === "ADMIN" && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleNavClick("admin")}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-200 transition-colors hover:bg-white/5 hover:text-white"
                      >
                        <ShieldCheck className="h-4 w-4 text-[#3B82F6]" />
                        Admin Dashboard
                      </button>
                    )}
                  </div>

                  <div className="border-t border-white/10 pt-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        onLogout();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-400 transition-colors hover:bg-rose-500/10"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
              >
                <LogIn className="h-4 w-4" />
                Login
              </button>
              <button
                type="button"
                onClick={onOpenRegister}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/25 transition-all hover:brightness-110"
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
          className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#11182B] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => handleNavClick("home")}
              className={navButtonClass("home")}
            >
              <Home className="h-4 w-4" />
              Home
            </button>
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

            <div className="mt-2 border-t border-white/10 pt-3">
              {currentUser ? (
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {currentUser.name}
                    </p>
                    <p className="truncate text-xs text-slate-400">{currentUser.email}</p>
                    <p className="text-[11px] font-semibold uppercase text-violet-300">
                      {currentUser.role}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-sm font-medium text-rose-300"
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
                    className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium text-slate-200"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenRegister();
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] px-3 py-2 text-sm font-semibold text-white"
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
