import { withUser } from "@/lib/middleware";
import { prisma } from "@/lib/prisma";
import { STATUS } from "@/lib/ticket";
import type { Status } from "@/generated/prisma/client";

export default withUser(async (req, res, user) => {
  if (req.method === "GET") {
    const { status } = req.query;
    if (status && !STATUS.includes(String(status))) {
      return res.status(400).json({ error: "Unknown status" });
    }

    const where: { userId?: number; status?: Status } = {};
    if (user.role !== "ADMIN") {
      where.userId = user.id;
    }
    if (status) {
      where.status = status as Status;
    }

    const tickets = await prisma.ticket.findMany({
      where,
      orderBy: { id: "desc" },
      select: {
        id: true,
        title: true,
        status: true,
        category: true,
        priority: true,
        createdAt: true,
        user: { select: { name: true } },
      },
    });

    return res.status(200).json({ tickets });
  }

  if (req.method === "POST") {
    if (user.role === "ADMIN") {
      return res.status(403).json({ error: "Only employees are allowed to crceate tickets" });
    }
    // no ?? {}
    const { title, description } = req.body;

    if (typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ error: "Please write a title" });
    }
    if (typeof description !== "string" || description.trim() === "") {
      return res.status(400).json({ error: "Please tell us what happened" });
    }

    // ticket creation
    const ticket = await prisma.ticket.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        userId: user.id,
      },
    });

    return res.status(201).json({ ticket });
  }

  return res.status(405).json({ error: "Method not allowed" });
});
