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
      router.push("/");
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    }
  }

  return (
    <main>
      <h2>Login form</h2>

      <form className={styles.box} onSubmit={handleRegisterSubmit}>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="...Name" />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="...Email" />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="...password"
        />
        {error && <p className={styles.error}>{error}</p>}

        <button type="submit">Register</button>
      </form>
      <p>
        Already a user? <Link href="./regsiter">Login</Link>
      </p>
    </main>
  );
}
