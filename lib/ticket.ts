import { prisma } from "./prisma";
import type { User } from "./middleware";

export const CATEGORIES = ["Hardware", "Software", "Network", "Account", "Other"];
export const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
export const STATUS = ["OPEN", "IN_PROGRESS", "SOLVED"];

// Deciding the shape of the AI's answer in advance.
export interface Suggestion {
  steps: string[];
  questions: string[];
  // only admins
  category?: string;
  priority?: string;
  causes?: string[];
}

// give tickets to only those allowed
export async function findTicket(idFromUrl: unknown, user: User) {
  const id = Number(idFromUrl);
  if (!Number.isInteger(id)) return null;

  const findTicket = await prisma.ticket.findUnique({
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

  if (!findTicket) return null;
  // only admins are allowed to open everyone's ticket
  // it says if user is not admin and trying to access another user's id return null
  if (user.role !== "ADMIN" && findTicket.userId !== user.id) {
    return null;
  }

  return findTicket;
}

// users only gets steps and questions, admins gets everything
export function visibleSuggestion(saved: unknown, user: User) {
  const suggestion = saved as Suggestion | null;
  // only admin gets full AI response
  if (!suggestion || user.role === "ADMIN") return suggestion;
  // employee gets limited response
  return {
    steps: suggestion.steps,
    questions: suggestion.questions,
  };
}
