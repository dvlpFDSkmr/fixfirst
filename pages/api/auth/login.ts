import { loginCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  const { email, password } = req.body ?? "";
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Email and password are required" });
  }
  if (!email.includes("@")) return res.status(400).json({ error: "Invalid email" });
  if (password.length < 8) return res.status(400).json({ error: "Password length must be greter than 8" });

  const cleanEmail = email.trim().toLowerCase();
  const findUser = await prisma.user.findUnique({ where: { email: cleanEmail } });
  const isCorrect = findUser && (await bcrypt.compare(password, findUser.passwordhash));

  if (!isCorrect) return res.status(401).json({ error: "Email or password is incorrect" });

  res.setHeader("Set-Cookie", loginCookie(findUser.id));
  return res.status(200).json({ message: "Logged in" });
}
