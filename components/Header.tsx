import { useRouter } from "next/router";
import styles from "../styles/Header.module.css";
import { send } from "@/lib/send";

export interface Me {
  id: number;
  name: string;
  role: "ADMIN" | "USER";
}

export default function Header({ me }: { me: Me }) {
  const router = useRouter();

  async function handleLogout() {
    await send("POST", "api/auth/logout");
    router.push("/login");
  }
  return (
    <div className={styles.header}>
      <h1>FixFirst</h1>
      <p>
        Hello, {me.name} {me.role === "ADMIN" && "(admin)"}
      </p>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}
