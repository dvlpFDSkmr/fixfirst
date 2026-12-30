import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import AdminPanel from "@/components/AdminPanel";
import AiHelp from "@/components/AiHelp";
import Chat from "@/components/Chat";
import EditForm from "@/components/EditForm";
import Header from "@/components/Header";
import { send } from "@/lib/send";
import styles from "@/styles/Ticket.module.css";
import type { Me, Ticket } from "@/types";
import Status from "@/components/Status";

export default function TicketPage() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(""); // the message box, the AI can fill it too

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
        const data = await send("GET", "/api/auth/me");
        setMe(data.user);
        loadTicket();
      } catch {
        router.push("/login"); // not logged in
      }
    }
    if (router.isReady) start(); // before that, the id is not known
  }, [router.isReady]);

  async function handleDelete() {
    if (!window.confirm("Delete this ticket?")) return;
    await send("DELETE", url);
    router.push("/");
  }

  function handleSaved() {
    setEditing(false);
    loadTicket();
  }

  if (!me) return <main>Loading...</main>;
  if (notFound)
    return (
      <main>
        Ticket not found. <Link href="/">Back</Link>
      </main>
    );
  if (!ticket) return <main>Loading...</main>;

  const isAdmin = me.role === "ADMIN";

  return (
    <main>
      <Header me={me} />
      <p>
        <Link href="/">Back</Link>
      </p>

      <div className={styles.columns}>
        <div>
          <section className={styles.box}>
            <p className={styles.small}>Problem reported by {ticket.user.name}</p>
            <h2>{ticket.title}</h2>
            <p>{ticket.description}</p>
            <p>
              <b>Status:</b> <Status status={ticket.status} />
            </p>
            {ticket.priority && (
              <p>
                <b>Type:</b> {ticket.category}, <b>Priority:</b> {ticket.priority}
              </p>
            )}

            {!isAdmin && <button onClick={() => setEditing(true)}>Edit</button>}
            {!isAdmin && <button onClick={handleDelete}>Delete</button>}
            {editing && <EditForm ticket={ticket} onSaved={handleSaved} onCancel={() => setEditing(false)} />}

            <AiHelp ticketId={ticket.id} isAdmin={isAdmin} onUse={setText} />
          </section>

          {isAdmin && <AdminPanel ticket={ticket} onSaved={loadTicket} />}
        </div>

        <Chat ticket={ticket} me={me} text={text} setText={setText} onSent={loadTicket} />
      </div>
    </main>
  );
}
