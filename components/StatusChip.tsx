import styles from "./StatusChip.module.css";

export default function StatusChip({ status }: { status: string }) {
  // Normalize string to match CSS keys
  const normalized = status.toLowerCase();
  
  return (
    <span className={`${styles.chip} ${styles[normalized] || styles.default}`}>
      {status}
    </span>
  );
}