import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  const { name, email, password } = req.body ?? {};
  if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Name, email and password are required" });
  }
  if (!name || name.trim() === "") return res.status(400).json({ error: "Empty name" });
  if (!email.includes("@")) return res.status(400).json({ error: "Invalid email" });
  if (password.length < 8) return res.status(400).json({ error: "Password length must be greter than 8" });

  // check if email exists
  const cleanEmail = email.trim().toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email: cleanEmail } });
  if (exists) {
    return res.status(409).json({ error: "User already exists" });
  }

  // hash and save
  const passwordhash = await bcrypt.hash(password, 10);
  const newUser = await prisma.user.create({
    data: { name: name.trim(), email: cleanEmail, passwordhash },
    select: { id: true, name: true, email: true, role: true },
  });

  return res.status(201).json({ newUser });
}
