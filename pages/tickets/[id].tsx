import Header from "@/components/Header";
import type { Me } from "@/components/Header";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { send } from "@/lib/send";
import styles from "@/styles/Ticket.module.css";

import AdminPanel from "@/components/AdminPanel";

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
}

export default function TicketPage() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [text, setText] = useState("");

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

  // copy the saved values into the form, then open it
  function startEdit() {
    if (!ticket) return;
    setTitle(ticket.title);
    setDescription(ticket.description);
    setEditing(true);
  }

  async function handleSave(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    try {
      await send("PATCH", url, { title, description });
      setEditing(false);
      loadTicket();
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this ticket?")) return;
    await send("DELETE", url);
    router.push("/");
  }

  async function handleSend(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    try {
      await send("POST", `${url}/messages`, { text });
      setText("");
      loadTicket();
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    }
  }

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

  const isAdmin = me.role === "ADMIN";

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

      {/* admin can not edit this */}
      {!isAdmin && <button onClick={startEdit}>Edit</button>}
      <button onClick={handleDelete}>Delete</button>

      {editing && (
        <form className={styles.box} onSubmit={handleSave}>
          <h3>Edit ticket</h3>
          <label>
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label>
            What happened?
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>

          <button type="submit">Save</button>
          {/* type button to avoid submit */}
          <button type="button" onClick={() => setEditing(false)}>
            Cancel
          </button>
        </form>
      )}

     {isAdmin && <AdminPanel ticket={ticket} onSaved={loadTicket} />}

      {error && <p className={styles.error}>{error}</p>}

      {/* Show the messages */}
      <h3>Messages</h3>
      {ticket.messages.length === 0 && <p>No messages yet.</p>}
      {ticket.messages.map((message) => (
        <div className={styles.box} key={message.id}>
          <b>{message.user.role === "ADMIN" ? "Support" : message.user.name}</b>
          <div>{message.text}</div>
        </div>
      ))}
      <form onSubmit={handleSend}>
        <label>
          Your message
          <textarea value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        <button type="submit">Send</button>
      </form>
    </main>
  );
}
