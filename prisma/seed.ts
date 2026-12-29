// runs outside next js via tsx, so env is not loaded here unlike lib/prisma.ts
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  // delete all old data, tickets and messages go too (onDelete: Cascade)
  await prisma.user.deleteMany();

  // admin: the maintenance team
  await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@fixfirst.com",
      passwordhash: await bcrypt.hash("admin123", 10),
      role: "ADMIN",
    },
  });

  // worker 1: tickets 1 and 2
  await prisma.user.create({
    data: {
      name: "Dev",
      email: "dev@fixfirst.com",
      passwordhash: await bcrypt.hash("dev12345", 10),
      ticket: {
        create: [
          {
            title: "Water leaking near gate 2",
            description: "Water is on the floor near gate 2 since morning.",
            category: "Water",
            priority: "LOW",
            status: "SOLVED",
          },
          {
            title: "Conveyor belt 2 stops again and again",
            description: "The belt stops every 10 minutes and starts again. It began today.",
          },
        ],
      },
    },
  });

  // worker 2: tickets 3 and 4
  await prisma.user.create({
    data: {
      name: "Kabir",
      email: "kabir@fixfirst.com",
      passwordhash: await bcrypt.hash("kabir123", 10),
      ticket: {
        create: [
          {
            title: "Drill machine makes a loud noise",
            description: "Machine 3 makes a loud noise when it starts.",
            category: "Machine",
            priority: "HIGH",
            status: "IN_PROGRESS",
          },
          {
            title: "Tube light not working",
            description: "Two tube lights in the store room are off.",
          },
        ],
      },
    },
  });

  console.log("3 users and 4 tickets are ready.");
  await prisma.$disconnect();
}

main();