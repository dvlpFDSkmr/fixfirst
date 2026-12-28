// Login Cookie

import jwt from "jsonwebtoken";
import type { NextApiRequest } from "next";
import { prisma } from "./prisma";
import { tokenizeArgs } from "next/dist/server/lib/utils";

const Cookie_name = "fixfirst_token";
const JWT_SECRET = process.env.JWT_SECRET ?? "";
const WEEK = 60 * 60 * 24 * 7;

export function loginCookie(userId: number): string {
  const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: WEEK });
  // SameSite=Lax :: another website can not post in our name
  // HttpPnly :: can not be accesed via JS
  return `${Cookie_name} = ${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${WEEK}`;
}

export const logoutCookie = `${Cookie_name} =; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`;

// taking token from cookie & check it
export async function getUser(req: NextApiRequest) {
  try {
    const token = req.cookies[Cookie_name] ?? "";
    const data = jwt.verify(token, JWT_SECRET) as { userId: number };

    await prisma.user.findUnique({
      where: { id: data.userId },
      select: { id: true, name: true, email: true, role: true }, // no passwordhash
    });
  } catch {
    return null; // in case of not having a cookie
  }
}
