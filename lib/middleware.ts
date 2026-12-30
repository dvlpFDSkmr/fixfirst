// login middleware
import type { NextApiRequest, NextApiResponse } from "next";
import { getUser } from "./auth";

// we can not guess getUser return type so we have to read from that function only
// getuser is an async function
export interface User {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
}
type Handler = (req: NextApiRequest, res: NextApiResponse, user: User) => unknown;

// user check
export function withUser(handler: Handler) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    // cookie se user nikalo
    const fetchedUser = await getUser(req);
    if (!fetchedUser) {
      return res.status(401).json({ error: "Please log in" });
    }
    console.log(`method : ${req.method} from ${req.url} by ${fetchedUser.name}`);
    return handler(req, res, fetchedUser);
  };
}

// admin check
export function withAdmin(handler: Handler) {
  // admin ofc is user of app, so 1st confirmed by withuser, then authorization happens
  return withUser((req, res, user) => {
    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Only for admins" });
    }
    return handler(req, res, user);
  });
}
