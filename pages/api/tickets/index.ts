import { withUser } from "@/lib/middleware";
import { prisma } from "@/lib/prisma";
import { STATUS } from "@/lib/ticket";
import type { Status } from "@/generated/prisma/client";

// withUser checks the login first (401)
export default withUser(async (req, res, user) => {
  // GET: list of tickets
  if (req.method === "GET") {
    const where: { userId?: number; status?: Status } = {};

    if (user.role === "ADMIN") {
      // admin sees all tickets, and can filter them by status
      const { status } = req.query;
      if (status && !STATUS.includes(String(status))) {
        return res.status(400).json({ error: "Unknown status" });
      }
      if (status) {
        where.status = status as Status;
      }
    } else {
      // worker gets only his own tickets, id comes from the login
      where.userId = user.id;
    }

    const tickets = await prisma.ticket.findMany({
      where,
      orderBy: { id: "desc" }, // newest first
      select: {
        id: true,
        title: true,
        status: true,
        category: true,
        priority: true,
        createdAt: true,
        user: { select: { name: true } }, // only the name, no email or password
      },
    });

    return res.status(200).json({ tickets });
  }

  // POST: create a new ticket
  if (req.method === "POST") {
    // role check: only workers create tickets
    if (user.role === "ADMIN") {
      return res.status(403).json({ error: "Only workers can create tickets" });
    }

    // take only these two fields from the body
    const { title, description } = req.body;

    if (typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ error: "Please write a title" });
    }
    if (typeof description !== "string" || description.trim() === "") {
      return res.status(400).json({ error: "Please tell us what happened" });
    }

    const ticket = await prisma.ticket.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        userId: user.id, // owner comes from the login, never from the body
      },
    });

    return res.status(201).json({ ticket });
  }

  // any other method
  return res.status(405).json({ error: "Method not allowed" });
});