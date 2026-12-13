import { Ticket } from "lucide-react";
import { ActiveTab } from "../types";

interface FooterProps {
  onTabChange: (tab: ActiveTab) => void;
}

export function Footer({ onTabChange }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Ticket className="h-4 w-4" />
          </span>
          <span className="font-semibold text-slate-900">EventPass</span>
          <span className="text-slate-400">•</span>
          <span>Event Ticket Booking System</span>
        </div>

        <nav className="flex items-center gap-5" aria-label="Footer">
          <button
            type="button"
            onClick={() => onTabChange("home")}
            className="font-medium text-slate-600 transition-colors hover:text-indigo-600"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onTabChange("events")}
            className="font-medium text-slate-600 transition-colors hover:text-indigo-600"
          >
            Upcoming Events
          </button>
          <button
            type="button"
            onClick={() => onTabChange("bookings")}
            className="font-medium text-slate-600 transition-colors hover:text-indigo-600"
          >
            My Bookings
          </button>
        </nav>

        <p className="text-xs text-slate-400">
          &copy; {new Date().getFullYear()} EventPass. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
