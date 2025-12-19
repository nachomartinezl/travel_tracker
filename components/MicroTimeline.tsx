import { useEffect, useMemo, useRef } from "react";
import styles from "./MicroTimeline.module.css";
import Flag from "./Flag";
import { formatDateWithYear } from "@/utils/formatting";

type Row = {
  source: string;
  source_id: string;
  seq: number;
  city: string;
  country_code: string;
  start_date: string; // YYYY-MM-DD
  end_date: string;   // YYYY-MM-DD
  status: string;
};

type Props = {
  rows: Row[];
  currentKey: string | null; // `${source}:${source_id}`
};

function todayISO_UTC() {
  return new Date().toISOString().slice(0, 10);
}

export default function MicroTimeline({ rows, currentKey }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const latestRef = useRef<HTMLDivElement>(null);

  const todayStr = useMemo(() => todayISO_UTC(), []);

  // Display rows in chronological order (oldest to newest)
  const displayRows = useMemo(() => rows, [rows]);

  // Auto-scroll to newest (latest) item on load/change
  useEffect(() => {
    if (!latestRef.current || !scrollRef.current) return;

    const container = scrollRef.current;
    const node = latestRef.current;

    setTimeout(() => {
      const left = node.offsetLeft - (container.clientWidth - node.clientWidth) + 50;
      container.scrollTo({ left, behavior: "smooth" });
    }, 100);
  }, [displayRows]);

  const getVariantClass = (row: Row) => {
    const key = `${row.source}:${row.source_id}`;
    if (currentKey === key) return styles.current;
    return row.end_date <= todayStr ? styles.past : styles.future;
  };

  return (
    <div className={styles.container} ref={scrollRef}>
      <div className={styles.track}>
        {displayRows.map((r, idx) => {
          const key = `${r.source}:${r.source_id}`;
          const isLatest = idx === displayRows.length - 1;

          return (
            <div
              key={key}
              className={`${styles.nodeWrapper} ${getVariantClass(r)}`}
              ref={isLatest ? latestRef : null}
            >
              <div className={styles.line} />
              <div className={styles.dot} />

              <div className={styles.info}>
                <span className={styles.city}>{r.city}</span>
                <div className={styles.flag}>
                  <Flag countryCode={r.country_code} />
                </div>
              </div>

              {(() => {
                const { monthDay, year } = formatDateWithYear(r.start_date);
                return (
                  <div className={styles.dateBlock}>
                    <span className={styles.date}>{monthDay}</span>
                    <span className={styles.year}>{year}</span>
                  </div>
                );
              })()}
            </div>
          );
        })}
      </div>
    </div>
  );
}
