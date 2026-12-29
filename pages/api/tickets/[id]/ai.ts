// One route that asks the AI about a ticket.

import { askAi } from "@/lib/askAi";
import { findTicket } from "@/lib/ticket";
import { withUser } from "@/lib/middleware";

export default withUser(async (req, res, user) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // first the check, then the AI
  const ticket = await findTicket(req.query.id, user);
  if (!ticket) return res.status(404).json({ error: "Ticket not found" });

  let task =
    "Give the worker 3 short and safe checks as a numbered list. No greeting and no closing line. " +
    "If there may be danger (electricity, fire, gas, moving parts), only say: stop, stay away and call the maintenance team.";

if (user.role === "ADMIN") {
  task = "Write a small reply from the maintenance team to the worker in 2-4 short sentences.";
}

  const prompt = `You help the maintenance team of a small factory. ${task} Answer in plain text.
Title: ${ticket.title}
Problem: ${ticket.description}`;

  try {
    const answer = await askAi(prompt);
    return res.status(200).json({ answer }); // nothing is saved
  } catch (error) {
    console.log("[ai]", error);
    return res.status(503).json({ error: "AI is not available right now" });
  }
});
