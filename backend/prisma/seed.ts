import { prisma } from "../src/config/prisma.js";

const daysFromNow = (days: number, hour = 19): Date => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const SEED_EVENTS = [
  {
    eventCode: "EVT-MUS-101",
    name: "Midnight Synthwave Live",
    venue: "Grand Civic Arena, Downtown",
    category: "Music",
    dateTime: daysFromNow(5, 20),
    ticketPrice: 65.0,
    totalSeats: 200,
    availableSeats: 200,
  },
  {
    eventCode: "EVT-TECH-102",
    name: "Cloud & AI Builders Summit",
    venue: "TechHub Convention Center",
    category: "Technology",
    dateTime: daysFromNow(9, 10),
    ticketPrice: 120.0,
    totalSeats: 300,
    availableSeats: 300,
  },
  {
    eventCode: "EVT-SPT-103",
    name: "Metro City Championship Finals",
    venue: "Riverside National Stadium",
    category: "Sports",
    dateTime: daysFromNow(14, 18),
    ticketPrice: 95.0,
    totalSeats: 500,
    availableSeats: 500,
  },
  {
    eventCode: "EVT-COM-104",
    name: "Late Night Stand-Up Showcase",
    venue: "Emerald Comedy Club",
    category: "Comedy",
    dateTime: daysFromNow(20, 21),
    ticketPrice: 40.0,
    totalSeats: 140,
    availableSeats: 140,
  },
  {
    eventCode: "EVT-WRK-105",
    name: "Hands-On TypeScript & PostgreSQL Workshop",
    venue: "Innovation Lab Auditorium",
    category: "Workshop",
    dateTime: daysFromNow(27, 14),
    ticketPrice: 55.0,
    totalSeats: 80,
    availableSeats: 80,
  },
];

async function main(): Promise<void> {
  for (const event of SEED_EVENTS) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      create: event,
      update: {
        name: event.name,
        venue: event.venue,
        category: event.category,
        dateTime: event.dateTime,
        ticketPrice: event.ticketPrice,
      },
    });
  }

  console.log(`Seeded ${SEED_EVENTS.length} upcoming events.`);
}

main()
  .catch((err) => {
    console.error("Failed to seed database:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
