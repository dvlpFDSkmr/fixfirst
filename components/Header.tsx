import { useRouter } from "next/router";
import { send } from "@/lib/send";
import styles from "@/styles/Header.module.css";
import type { Me } from "@/types";

export default function Header({ me }: { me: Me }) {
  const router = useRouter();

  async function handleLogout() {
    await send("POST", "/api/auth/logout");
    router.push("/login");
  }

  return (
    <header className={styles.header}>
      <div>
        <h1>FixFirst 🛠️</h1>
        <p>Factory 🏭 Maintenance Desk</p>
      </div>
      <div>
        <span>
          {me.name} ({me.role === "ADMIN" ? "Maintenance team" : "Worker"})
        </span>
        <button onClick={handleLogout}>Logout</button>
      </div>
    </header>
  );
}
