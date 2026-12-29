import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { send } from "@/lib/send";
import styles from "../styles/Home.module.css";
import Link from "next/link";
import Header from "@/components/Header";
import type { Me, TicketRow } from "@/types";
import Status from "@/components/Status";

export default function MyTicketsPage() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [listError, setListError] = useState<string>("");

  // form states
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [formError, setFormError] = useState<string>("");

  // needed in two places: when the page opens (useEffect) and after a new ticket, so it is not written inside useEffect
  async function loadTickets() {
    setListError("");
    try {
      const data = await send("GET", "/api/tickets");
      setTickets(data.tickets);
    } catch {
      setListError("Could not load your tickets.");
    }
    setLoading(false);
  }

  useEffect(() => {
    async function start() {
      try {
        // me already checks whether user is logged in or not
        const response = await send("GET", "/api/auth/me");
        if (response.user.role === "ADMIN") return router.push("/admin");

        loadTickets();
        setMe(response.user);
      } catch {
        // not logged in
        router.push("/login");
      }
    }

    start();
  }, [router]);

  async function handleFormSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");
    try {
      await send("POST", "/api/tickets", { title, description });
      setTitle("");
      setDescription("");
      loadTickets();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not create your ticket.");
    }
  }

  if (!me) return <main>Loading...</main>;

  return (
    <main>
      <Header me={me} />
      <p className={styles.warning}>
        ⚠️ <b>Danger?</b> Do not wait for a reply here. Stop the machine, stay away and call your supervisor.
      </p>
      <h2>Report a problem</h2>
      <form onSubmit={handleFormSubmit}>
        <label>
          Title
          <input
            type="text"
            value={title}
            placeholder="Example: Conveyor belt 2 stopped"
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>

        <label>
          What happened?
          <textarea
            value={description}
            placeholder="Which machine, where, and since when?"
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        {formError && <p className={styles.error}>{formError}</p>}
        <button type="submit">Send report</button>
      </form>

      <h2>My tickets</h2>
      {loading && <p>Loading...</p>}
      {listError && <p className={styles.error}>{listError}</p>}
      {!loading && !listError && tickets.length === 0 && <p>No tickets yet.</p>}

      {tickets.map((ticket) => (
        <div className={styles.box} key={ticket.id}>
          <Link href={`/tickets/${ticket.id}`}>{ticket.title}</Link> <Status status={ticket.status} />
          <div className={styles.small}>
            {ticket.priority ? `${ticket.category}, ${ticket.priority}` : "Not reviewed yet"}
          </div>
        </div>
      ))}
    </main>
  );
}
