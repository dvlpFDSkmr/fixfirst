import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import type { Me, TicketRow } from "@/types";
import { send } from "@/lib/send";
import styles from "../styles/Admin.module.css";
import Status from "@/components/Status";

export default function AdminPage() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function start() {
      try {
        const data = await send("GET", "/api/auth/me");
        setMe(data.user);
      } catch {
        router.push("/login"); // not logged in
      }
    }

    start();
  }, [router]);

  // runs when the user is known, and every time the filter changes
  useEffect(() => {
    async function loadTickets() {
      setError("");
      try {
        const data = await send("GET", `/api/tickets?status=${status}`);
        setTickets(data.tickets);
      } catch (problem) {
        setError((problem as Error).message);
      }
    }
    if (me?.role === "ADMIN") loadTickets();
  }, [me, status]);

  if (!me) return <main>Loading...</main>;
  if (me.role !== "ADMIN") {
    return (
      <main>
        <Header me={me} />
        <h2>Only for admins</h2>
        <Link href="/">Back to my tickets</Link>
      </main>
    );
  }
  return (
    <main>
      <Header me={me} />

      <h2>All reported problems</h2>
      <label>
        Status
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="SOLVED">Solved</option>
        </select>
      </label>
      {error && <p className={styles.error}>{error}</p>}
      {tickets.length === 0 && <p>No tickets here.</p>}
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Worker</th>
            <th>Type</th>
            <th>Priority</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id}>
              <td>
                <Link href={`/tickets/${ticket.id}`}>{ticket.title}</Link>
              </td>
              <td>{ticket.user.name}</td>
              <td>{ticket.category}</td>
              <td className={ticket.priority === "HIGH" ? styles.high : ""}>{ticket.priority}</td>
              <td>
                <Status status={ticket.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
