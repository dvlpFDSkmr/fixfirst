// Goal of this file is like evry API needs DB and tries to make their own client, causing lots of connections
// this file is initialized with globalThis as NextJs reloads files on each save, object must be somewhere so that it does not get lost on reload
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

const globalPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

export const prisma = globalPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") {
  globalPrisma.prisma = prisma;
}
