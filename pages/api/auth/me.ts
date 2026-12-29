// who am i?
// usage of middleware
import { withUser } from "@/lib/middleware";
import { prisma } from "@/lib/prisma";

export default withUser(async (req, res, user) => {
  if (req.method === "GET") {
    return res.status(200).json({ user });
  }

  if (req.method === "PATCH") {
    const { name } = req.body ?? "";
    if (typeof name !== "string" || name.trim() === "") return res.status(400).json({ error: "Please write your name" });

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { name: name.trim() },
      select: { id: true, name: true, email: true, role: true },
    });
    return res.status(200).json({ user: updated });
  }

  return res.status(405).json({ error: "Method not allowed" });
});