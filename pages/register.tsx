import { useRouter } from "next/router";
import styles from "../styles/Auth.module.css";
import React, { useState } from "react";
import { send } from "@/lib/send";
import Link from "next/link";

export default function Register() {
  const router = useRouter();
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");

  async function handleRegisterSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    try {
      await send("POST", "/api/auth/register", { name, email, password });
      router.push("/login");
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    }
  }

  return (
    <main>
      <form className={styles.box} onSubmit={handleRegisterSubmit}>
        <h2>FixFirst Register</h2>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />

        {error && <p className={styles.error}>{error}</p>}

        <button type="submit">Register</button>
        <p>
          Already a user? <Link href="/login">Login</Link>
        </p>
      </form>
    </main>
  );
}