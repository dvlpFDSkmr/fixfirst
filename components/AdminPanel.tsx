import React, { useState } from "react";
import { send } from "@/lib/send";
import type { Ticket } from "@/types";
import styles from "@/styles/Ticket.module.css";

interface Props {
  ticket: Ticket;
  onSaved: () => void;
}

export default function AdminPanel({ ticket, onSaved }: Props) {
  const [category, setCategory] = useState(ticket.category ?? "");
  const [priority, setPriority] = useState(ticket.priority ?? "");
  const [status, setStatus] = useState(ticket.status);
  const [error, setError] = useState("");

  async function handleSave(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      await send("PATCH", `/api/admin/tickets/${ticket.id}`, { category, priority, status });
      onSaved();
    } catch (problem) {
      setError((problem as Error).message);
    }
  }
  return (
    <form className={styles.box} onSubmit={handleSave}>
      <h2>Decision (only maintenance sees this)</h2>
      <label>
        Type
        <select value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">Choose</option>
          <option>Machine</option>
          <option>Electrical</option>
          <option>Water</option>
          <option>Safety</option>
          <option>Computer</option>
          <option>Other</option>
        </select>
      </label>
      <label>
        Priority
        <select value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="">Choose</option>
          <option>LOW</option>
          <option>MEDIUM</option>
          <option>HIGH</option>
        </select>
      </label>
      <label>
        Status
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option>OPEN</option>
          <option>IN_PROGRESS</option>
          <option>SOLVED</option>
        </select>
      </label>
      {error && <p className={styles.error}>{error}</p>}
      <button type="submit">Save</button>
    </form>
  );
}
