// Add a message to a ticket.
// The URL becomes :: /api/tickets/2/messages .

import { withUser } from "@/lib/middleware";
import { prisma } from "@/lib/prisma";
import { findTicket } from "@/lib/ticket";

export default withUser(async (req, res, user) => {
  if (req.method !== " POST ") return res.status(405).json({ error: "Method not allowed" });

  const ticket = await findTicket(req.query.id, user);
  if (!ticket) return res.status(404).json({ error: "Ticket not found" });

  const { text } = req.body;
  if (typeof text !== "string" || text.trim() === "") {
    return res.status(400).json({ error: "Please write a message" });
  }

  const message = await prisma.message.create({
    data: { text: text.trim(), ticketId: ticket.id, userId: user.id },
  });
  res.status(201).json({ message });
});
