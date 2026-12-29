import { prisma } from "./prisma";
import type { User } from "./middleware";

export const CATEGORIES = ["Machine", "Electrical", "Water", "Safety", "Computer", "Other"];
export const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
export const STATUS = ["OPEN", "IN_PROGRESS", "SOLVED"];

// give tickets to only those allowed
export async function findTicket(idFromUrl: unknown, user: User) {
  const id = Number(idFromUrl);
  if (!Number.isInteger(id)) return null;

  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      // bring user name, syntax of getting name from user
      user: { select: { name: true } },
      messages: {
        orderBy: { id: "asc" },
        include: {
          user: { select: { name: true, role: true } },
        },
      },
    },
  });

  if (!ticket) return null;
  // only admins are allowed to open everyone's ticket
  // if the user is not an admin and this is someone else's ticket, return null
  if (user.role !== "ADMIN" && ticket.userId !== user.id) {
    return null;
  }

  return ticket;
}


