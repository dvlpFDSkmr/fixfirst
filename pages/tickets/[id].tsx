import Header from "@/components/Header";
import type { Me } from "@/components/Header";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { send } from "@/lib/send";
import type { Suggestion } from "@/lib/ticket";
import styles from "@/styles/Ticket.module.css";

interface Message {
  id: number;
  text: string;
  user: { name: string; role: string };
}

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: string;
  category: string | null;
  priority: string | null;
  user: { name: string };
  messages: Message[];
  aiSuggestion: Suggestion | null;
}

export default function TicketPage() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [notFound, setNotFound] = useState(false);

  const url = `/api/tickets/${router.query.id}`;

  async function loadTicket() {
    try {
      const data = await send("GET", url);
      setTicket(data.ticket);
    } catch {
      setNotFound(true);
    }
  }

  useEffect(() => {
    async function start() {
      try {
        // same URL as in pages/index.tsx, with / at the start
        const response = await send("GET", "/api/auth/me");
        setMe(response.user);
        loadTicket();
      } catch {
        // not logged in
        router.push("/login");
      }
    }

    // before isReady is true, router.query.id is undefined
    if (router.isReady) start();
  }, [router.isReady]);

  if (!me) return <main>Loading...</main>;

  // must come before !ticket, because ticket stays null after a 404
  if (notFound) {
    return (
      <main>
        <Header me={me} />
        <h2>Ticket not found</h2>
        <p>This ticket does not exist, or it is not yours.</p>
        <Link href="/">Back to my tickets</Link>
      </main>
    );
  }

  if (!ticket) return <main>Loading...</main>;

  return (
    <main>
      <Header me={me} />
      <p>
        <Link href="/">Back</Link>
      </p>
      <h2>{ticket.title}</h2>
      <p>{ticket.description}</p>
      <p>Status: {ticket.status}</p>
      <p className={styles.small}>
        From {ticket.user.name}. {ticket.priority ? `${ticket.category}, ${ticket.priority}` : "Not reviewed yet"}
      </p>
    </main>
  );
}
