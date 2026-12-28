// runs outside next js via tsx, so env is not loaded here unlike lib/prisma.ts
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

// creating own client instead of using global one
const prisma = new PrismaClient({
  // adapter gets database url as connectionString
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  // delete all old data
  await prisma.user.deleteMany();

  // shared by all test users
  const passwordhash = await bcrypt.hash("Pass@1234", 10);

  await prisma.user.create({
    data: { name: "Admin", email: "admin@fixfirst.com", passwordhash, role: "ADMIN" },
  });

  await prisma.user.create({
    data: {
      name: "Dev",
      email: "dev@fixfirst.com",
      passwordhash,
      role: "USER",
      ticket: {
        create: [
          { title: "Cannot connect to the printer", description: "The printer on floor 2 is not in my list" },
          {
            title: "Laptop becomes very slow",
            description: "My laptop gets very slow when I open many apps. It started 2 days ago.",
          },
        ],
      },
    },
  });

  await prisma.user.create({
    data: {
      name: "Kabir",
      email: "kabir@fixfirst.com",
      passwordhash,
      role: "USER",
      ticket: {
        create: [
          { title: "Screen is blank", description: "The laptop turns on, but the screen stays black" },
          {
            title: "Forgot my email password",
            description: "I cannot open my office email.",
          },
        ],
      },
    },
  });

  console.log("3 users and 4 tickets are ready.");
  await prisma.$disconnect();
}

main();
