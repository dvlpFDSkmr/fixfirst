import { useState } from "react";
import { send } from "@/lib/send";
import styles from "@/styles/Ticket.module.css";
import type { Me, Ticket } from "@/types";

interface Props {
  ticket: Ticket;
  me: Me;
  text: string;
  setText: (text: string) => void;
  onSent: () => void;
}

export default function Chat({ ticket, me, text, setText, onSent }: Props) {
  const [error, setError] = useState("");

  async function handleSend(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    try {
      await send("POST", `/api/tickets/${ticket.id}/messages`, { text });
      setText("");
      onSent();
    } catch (error) {
      setError((error as Error).message);
    }
  }

  return (
    <section className={styles.box}>
      <h2>{me.role === "ADMIN" ? `Chat with ${ticket.user.name}` : "Chat with support"}</h2>

      {ticket.messages.length === 0 && <p>No messages yet.</p>}
      {ticket.messages.map((message) => (
        <p key={message.id} className={message.user.role === "ADMIN" ? styles.support : styles.employee}>
          <b>{message.user.role === "ADMIN" ? "Support" : message.user.name}:</b> {message.text}
        </p>
      ))}

      <form onSubmit={handleSend}>
        <textarea placeholder="Your message" value={text} onChange={(e) => setText(e.target.value)} />
        {error && <p className={styles.error}>{error}</p>}
        <button type="submit">Send</button>
      </form>
    </section>
  );
}
