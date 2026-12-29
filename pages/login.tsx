import { useRouter } from "next/router";
import styles from "../styles/Auth.module.css";
import React, { useState } from "react";
import { send } from "@/lib/send";
import Link from "next/link";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");

  async function handleLoginSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    try {
      await send("POST", "/api/auth/login", { email, password });
      router.push("/");
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    }
  }

  return (
    <main>
      <form className={styles.box} onSubmit={handleLoginSubmit}>
        <h2>FixFirst Login</h2>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />

        {error && <p className={styles.error}>{error}</p>}

        <button type="submit">Login</button>
        <p>
          Not registered? <Link href="/register">Register</Link>
        </p>
      </form>
    </main>
  );
}
