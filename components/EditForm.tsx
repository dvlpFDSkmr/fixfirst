import { useState } from "react";
import { send } from "@/lib/send";
import styles from "@/styles/Ticket.module.css";
import type { Ticket } from "@/types";

interface Props {
  ticket: Ticket;
  onSaved: () => void;
  onCancel: () => void;
}

export default function EditForm({ ticket, onSaved, onCancel }: Props) {
  const [title, setTitle] = useState(ticket.title);
  const [description, setDescription] = useState(ticket.description);
  const [error, setError] = useState("");

  async function handleSave(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    try {
      await send("PATCH", `/api/tickets/${ticket.id}`, { title, description });
      onSaved();
    } catch (error) {
      setError((error as Error).message);
    }
  }

  return (
    <form onSubmit={handleSave}>
      <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea placeholder="What happened?" value={description} onChange={(e) => setDescription(e.target.value)} />
      {error && <p className={styles.error}>{error}</p>}
      <button type="submit">Save</button>
      <button type="button" onClick={onCancel}>
        Cancel
      </button>
    </form>
  );
}
