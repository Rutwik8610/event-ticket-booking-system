import bcrypt from "bcrypt";
import { Role } from "../generated/prisma/client.js";
import { prisma } from "../src/config/prisma.js";

const SALT_ROUNDS = 10;

async function main(): Promise<void> {
  const rawEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const rawPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME?.trim() || "System Admin";

  if (!rawEmail || !rawPassword) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required to seed an admin user."
    );
  }

  if (rawPassword.length < 6) {
    throw new Error("ADMIN_PASSWORD must be at least 6 characters long.");
  }

  const existing = await prisma.user.findUnique({
    where: { email: rawEmail },
    select: { id: true, role: true },
  });

  if (existing && existing.role !== Role.ADMIN) {
    throw new Error(
      `Refusing to promote existing ${existing.role} account (${rawEmail}) to ADMIN.`
    );
  }

  const passwordHash = await bcrypt.hash(rawPassword, SALT_ROUNDS);

  const admin = existing
    ? await prisma.user.update({
        where: { id: existing.id },
        data: {
          name: adminName,
          passwordHash,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      })
    : await prisma.user.create({
        data: {
          name: adminName,
          email: rawEmail,
          passwordHash,
          role: Role.ADMIN,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      });

  console.log(
    `Admin user ${existing ? "updated" : "created"}: ${admin.email} (role: ${admin.role})`
  );
}

main()
  .catch((err) => {
    console.error("Failed to seed admin user:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
