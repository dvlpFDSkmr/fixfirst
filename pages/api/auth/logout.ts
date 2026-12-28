import { logoutCookie } from "@/lib/auth";
import type { NextApiRequest, NextApiResponse } from "next";

// no need of async we are just deleteing cookies
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }
  res.setHeader("Set-Cookie", logoutCookie);

  return res.status(200).json({ message: "Logged out" });
}
