import { BookingItem, EventItem, MockUserRecord } from "../types";

/**
 * Generates a crisp, self-contained SVG cover image for an event category
 * so cards always render reliably without external CDN dependencies.
 */
export function createEventCoverImage(
  title: string,
  category: string,
  fromColor: string,
  toColor: string
): string {
  const safeTitle = title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const safeCategory = category.toUpperCase();
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${fromColor}" />
          <stop offset="100%" stop-color="${toColor}" />
        </linearGradient>
      </defs>
      <rect width="800" height="420" fill="url(#bg)" />
      <circle cx="690" cy="70" r="130" fill="rgba(255,255,255,0.10)" />
      <circle cx="110" cy="360" r="160" fill="rgba(255,255,255,0.08)" />
      <rect x="48" y="48" width="136" height="34" rx="17" fill="rgba(255,255,255,0.2)" />
      <text x="116" y="70" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-size="14" font-weight="700" letter-spacing="1.5">${safeCategory}</text>
      <text x="48" y="340" fill="#ffffff" font-family="system-ui, sans-serif" font-size="32" font-weight="800">${safeTitle.slice(0, 34)}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const daysFromNowIso = (days: number, hour = 19): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

export const EVENT_CATEGORIES = ["Music", "Technology", "Business", "Arts", "Sports"] as const;

export const INITIAL_MOCK_USERS: MockUserRecord[] = [
  {
    id: "user-1",
    name: "Alex Rivera",
    email: "alex@example.com",
    password: "password123",
    role: "USER",
  },
  {
    id: "admin-1",
    name: "Admin Coordinator",
    email: "admin@eventpass.com",
    password: "admin123",
    role: "ADMIN",
  },
];

export const INITIAL_MOCK_EVENTS: EventItem[] = [
  {
    id: "evt-1",
    eventCode: "MUS-2026-01",
    name: "Midnight Synthwave Live",
    venue: "Grand Civic Arena, Downtown",
    category: "Music",
    dateTime: daysFromNowIso(4, 20),
    ticketPrice: 65,
    totalSeats: 200,
    availableSeats: 48,
    imageUrl: createEventCoverImage("Midnight Synthwave Live", "Music", "#4f46e5", "#9333ea"),
  },
  {
    id: "evt-2",
    eventCode: "TECH-2026-02",
    name: "Cloud & AI Builders Summit",
    venue: "TechHub Convention Center",
    category: "Technology",
    dateTime: daysFromNowIso(9, 9),
    ticketPrice: 120,
    totalSeats: 350,
    availableSeats: 112,
    imageUrl: createEventCoverImage("Cloud & AI Builders Summit", "Technology", "#0284c7", "#0f766e"),
  },
  {
    id: "evt-3",
    eventCode: "BUS-2026-03",
    name: "Founders & Product Leadership Forum",
    venue: "Harborview Conference Hall",
    category: "Business",
    dateTime: daysFromNowIso(14, 10),
    ticketPrice: 85,
    totalSeats: 150,
    availableSeats: 0,
    imageUrl: createEventCoverImage("Founders Leadership Forum", "Business", "#1e293b", "#475569"),
  },
  {
    id: "evt-4",
    eventCode: "ART-2026-04",
    name: "Contemporary Digital Art Expo",
    venue: "National Modern Gallery",
    category: "Arts",
    dateTime: daysFromNowIso(18, 17),
    ticketPrice: 35,
    totalSeats: 120,
    availableSeats: 74,
    imageUrl: createEventCoverImage("Contemporary Digital Art", "Arts", "#db2777", "#ea580c"),
  },
  {
    id: "evt-5",
    eventCode: "SPT-2026-05",
    name: "Metro City Championship Finals",
    venue: "Riverside National Stadium",
    category: "Sports",
    dateTime: daysFromNowIso(23, 18),
    ticketPrice: 95,
    totalSeats: 500,
    availableSeats: 190,
    imageUrl: createEventCoverImage("Metro Championship Finals", "Sports", "#059669", "#0d9488"),
  },
  {
    id: "evt-6",
    eventCode: "TECH-2026-06",
    name: "Full-Stack Security Workshop",
    venue: "Innovation Lab Auditorium",
    category: "Technology",
    dateTime: daysFromNowIso(-1, 14),
    ticketPrice: 50,
    totalSeats: 80,
    availableSeats: 15,
    imageUrl: createEventCoverImage("Full-Stack Security", "Technology", "#334155", "#0f172a"),
  },
];

export const INITIAL_MOCK_BOOKINGS: BookingItem[] = [
  {
    id: "bkg-101",
    userId: "user-1",
    eventId: "evt-1",
    tickets: 2,
    unitPrice: 65,
    totalPrice: 130,
    status: "CONFIRMED",
    createdAt: daysFromNowIso(-2, 11),
    cancelledAt: null,
  },
  {
    id: "bkg-102",
    userId: "user-1",
    eventId: "evt-4",
    tickets: 1,
    unitPrice: 35,
    totalPrice: 35,
    status: "CANCELLED",
    createdAt: daysFromNowIso(-4, 15),
    cancelledAt: daysFromNowIso(-3, 9),
  },
];
