import styles from "@/styles/Status.module.css";

export default function Status({ status }: { status: string }) {
  return <span className={styles[status]}>{status.replace("_", " ")}</span>;
}