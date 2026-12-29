// and admin exclusive route

import { withAdmin } from "@/lib/middleware";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, PRIORITIES, STATUS, findTicket } from "@/lib/ticket";

// Ek hi Ticket table hai jisme sabke tickets saath pade hain
export default withAdmin(async (req, res, user) => {
  if (req.method !== "PATCH") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const ticket = await findTicket(req.query.id, user);
  if (!ticket) return res.status(404).json({ error: "Ticket not found" });

  // Check three values and save them.
  const { category, priority, status } = req.body;
  if (!CATEGORIES.includes(category)) {
    return res.status(400).json({ error: "Please choose a type" });
  }
  if (!PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: "Please choose a priority" });
  }
  if (!STATUS.includes(status)) {
    return res.status(400).json({ error: "Please choose a status" });
  }

  await prisma.ticket.update({
    where: { id: ticket.id },
    data: { category, priority, status },
  });
  res.status(200).json({ message: "Saved" });
});
