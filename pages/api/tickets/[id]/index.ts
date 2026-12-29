// Return one ticket, only to those allowed.
import { withUser } from "@/lib/middleware";
import { prisma } from "@/lib/prisma";
import { findTicket, visibleSuggestion } from "@/lib/ticket";

export default withUser(async (req, res, user) => {
  const ticket = await findTicket(req.query.id, user);
  if (!ticket) return res.status(404).json({ error: "Ticket not found." });

  if (req.method === "GET") {
    // only get visible part as per user role
    const aiSuggestion = visibleSuggestion(ticket.aiSuggestion, user);
    return res.status(200).json({ ticket: { ...ticket, aiSuggestion } });
  }

  // change text
  if (req.method === "PATCH") {
    // now admin can read tickets but can not change the ticket title
    if (user.role === "ADMIN") return res.status(403).json({ error: "Not allowed" });

    const { title, description } = req.body;
    if (typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ error: "Please write a title" });
    }
    if (typeof description !== "string" || description.trim() === "") {
      return res.status(400).json({ error: "Please tell us what happened" });
    }

    const updatedTicket = await prisma.ticket.update({
      where: { id: ticket.id },
      data: { title: title.trim(), description: description.trim() },
    });

    return res.status(200).json({ updatedTicket });
  }

  if (req.method === "DELETE") {
    await prisma.ticket.delete({ where: { id: ticket.id } });
    return res.status(200).json({ message: "Deleted" });
  }

  return res.status(405).json({ error: "Method not allowed" });
});
