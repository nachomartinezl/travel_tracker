"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./Timeline.module.css";
import MicroTimeline from "@/components/MicroTimeline";
import CurrentStayCard from "@/components/CurrentStayCard";
import TripRow from "@/components/TripRow";

type Row = {
  source: "stay" | "plan";
  source_id: string;
  seq: number;
  city: string;
  country_code: string;
  start_date: string; // YYYY-MM-DD
  end_date: string;   // YYYY-MM-DD
  status: string;
};

function todayISO_UTC(): string {
  // avoids timezone edges; matches YYYY-MM-DD lexicographic comparisons
  return new Date().toISOString().slice(0, 10);
}

function sourceRank(source: Row["source"]) {
  // prefer real stays over plans if both overlap
  return source === "stay" ? 0 : 1;
}

export default function TimelinePage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch("/api/timeline", { cache: "no-store" });
        const json = await res.json();

        if (!res.ok) throw new Error(json?.error || "Failed to load timeline");

        const data: Row[] = json?.data ?? [];

        // If API is already ordered, you can remove this block.
        // Keep it only if you can't guarantee ordering server-side.
        data.sort((a, b) => {
          const byStart = a.start_date.localeCompare(b.start_date);
          if (byStart !== 0) return byStart;
          const byEnd = a.end_date.localeCompare(b.end_date);
          if (byEnd !== 0) return byEnd;
          const bySource = sourceRank(a.source) - sourceRank(b.source);
          if (bySource !== 0) return bySource;
          return a.source_id.localeCompare(b.source_id);
        });

        if (alive) setRows(data);
      } catch (e) {
        if (alive) {
          if (e instanceof Error) {
            setError(e.message);
          } else {
            setError("Unknown error");
          }
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const todayStr = useMemo(() => todayISO_UTC(), []);

  const { currentTrip, upcomingTrips, pastTrips } = useMemo(() => {
    // candidates overlapping "today"
    const overlapping = rows.filter(
      (r) => todayStr >= r.start_date && todayStr < r.end_date
    );

    // choose best candidate: stay > plan, then earliest start
    const current =
      overlapping
        .sort((a, b) => {
          const bySource = sourceRank(a.source) - sourceRank(b.source);
          if (bySource !== 0) return bySource;
          return a.start_date.localeCompare(b.start_date);
        })[0] ?? null;

    const upcoming = rows.filter((r) => r.start_date > todayStr);
    const past = rows.filter((r) => r.end_date <= todayStr);

    return { currentTrip: current, upcomingTrips: upcoming, pastTrips: past };
  }, [rows, todayStr]);

  if (loading) return <div className={styles.loading}>Loading...</div>;
  if (error) return <div className={styles.loading}>Error: {error}</div>;

  return (
    <div className={styles.screen}>
      <section className={styles.topSection}>
        <MicroTimeline rows={pastTrips} currentKey={null} />
      </section>

      <div className={styles.scrollableContent}>
        <h1 className={styles.title}>Dashboard</h1>

        {currentTrip && <CurrentStayCard data={currentTrip} />}

        <section className={styles.listSection}>
          <div className={styles.listHeader}>
            <h3>Coming Up</h3>
            <span className={styles.pill}>{upcomingTrips.length}</span>
          </div>

          <div className={styles.listCard}>
            {upcomingTrips.length === 0 ? (
              <div className={styles.empty}>No upcoming plans</div>
            ) : (
              upcomingTrips.map((row) => (
                <TripRow key={`${row.source}:${row.source_id}`} data={row} />
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
