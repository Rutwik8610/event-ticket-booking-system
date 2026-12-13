import { Ticket } from "lucide-react";
import { ActiveTab } from "../types";

interface FooterProps {
  onTabChange: (tab: ActiveTab) => void;
}

export function Footer({ onTabChange }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-white/10 bg-[#0B1020]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-400 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#8B5CF6] to-[#3B82F6] text-white">
            <Ticket className="h-4 w-4" />
          </span>
          <span className="font-semibold text-white">EventPass</span>
          <span className="text-slate-600">•</span>
          <span>Event Ticket Booking System</span>
        </div>

        <nav className="flex items-center gap-5" aria-label="Footer">
          <button
            type="button"
            onClick={() => onTabChange("home")}
            className="font-medium text-slate-400 transition-colors hover:text-violet-300"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onTabChange("events")}
            className="font-medium text-slate-400 transition-colors hover:text-violet-300"
          >
            Upcoming Events
          </button>
          <button
            type="button"
            onClick={() => onTabChange("bookings")}
            className="font-medium text-slate-400 transition-colors hover:text-violet-300"
          >
            My Bookings
          </button>
        </nav>

        <p className="text-xs text-slate-500">
          &copy; {new Date().getFullYear()} EventPass. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
