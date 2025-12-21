"use client";

import { useEffect, useMemo, useState } from "react";
import CountrySelector from "@/components/CountrySelector";
import Button from "@/components/Button";
import Input from "@/components/Input";
import Select from "@/components/Select";
import s from "./Plans.module.css";

type PlanRow = {
  id: string;
  city: string;
  country_code: string;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  status: "planned" | "confirmed";
  transportation: string | null;
  notes: string | null;
  created_at?: string;
  updated_at?: string;
};

type PlanCreate = {
  city: string;
  country_code: string;
  start_date: string;
  end_date: string;
  status?: "planned" | "confirmed";
  transportation?: string | null;
  notes?: string | null;
};

function isoToday(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function PlansPage() {
  const [rows, setRows] = useState<PlanRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [form, setForm] = useState<PlanCreate>({
    city: "",
    country_code: "",
    start_date: isoToday(),
    end_date: isoToday(),
    status: "planned",
    transportation: "",
    notes: "",
  });

  const canSubmit = useMemo(() => {
    return (
      form.city.trim().length > 0 &&
      form.country_code.trim().length === 2 &&
      form.start_date.trim().length === 10 &&
      form.end_date.trim().length === 10
    );
  }, [form]);

  async function refresh() {
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch("/api/plans", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Failed to load plans");
      setRows(json.data || []);
    } catch (e) {
      if (e instanceof Error) {
        setErr(e.message);
      } else {
        setErr("Unknown error");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function createPlan() {
    setErr(null);
    try {
      const payload: PlanCreate = {
        city: form.city.trim(),
        country_code: form.country_code.trim().toUpperCase(),
        start_date: form.start_date,
        end_date: form.end_date,
        status: form.status ?? "planned",
        transportation: form.transportation?.trim() ? form.transportation.trim() : null,
        notes: form.notes?.trim() ? form.notes.trim() : null,
      };

      const res = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Failed to create plan");

      setForm((f) => ({
        ...f,
        city: "",
        country_code: "",
        transportation: "",
        notes: "",
      }));
      await refresh();
    } catch (e) {
      if (e instanceof Error) {
        setErr(e.message);
      } else {
        setErr("Unknown error");
      }
    }
  }

  async function deletePlan(id: string) {
    if (!confirm("Delete this plan?")) return;
    setErr(null);
    try {
      const res = await fetch(`/api/plans/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Failed to delete plan");
      await refresh();
    } catch (e) {
      if (e instanceof Error) {
        setErr(e.message);
      } else {
        setErr("Unknown error");
      }
    }
  }

  return (
    <div className="screen">
      <div className="container">
        <h1 className="title">Plans</h1>

        <section>
          <div className="formCard">
            <h2 className="sectionTitle">Create Plan</h2>

            {err && <div className="errorMessage">{err}</div>}

            <div className="twoColGrid">
              <div className="formGroup">
                <label className="label">City</label>
                <Input
                  value={form.city}
                  onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                  placeholder="Istanbul"
                />
              </div>

              <div className="formGroup">
                <label className="label">Country</label>
                <CountrySelector
                  label=""
                  value={form.country_code}
                  onChange={(code) => setForm((f) => ({ ...f, country_code: code }))}
                />
              </div>
            </div>

            <div className="threeColGrid">
              <div className="formGroup">
                <label className="label">Start Date</label>
                <Input
                  type="date"
                  value={form.start_date}
                  onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))}
                />
              </div>

              <div className="formGroup">
                <label className="label">End Date</label>
                <Input
                  type="date"
                  value={form.end_date}
                  onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))}
                />
              </div>

              <div className="formGroup">
                <label className="label">Status</label>
                <Select
                  value={form.status}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      status: e.target.value as "planned" | "confirmed",
                    }))
                  }
                >
                  <option value="planned">Planned</option>
                  <option value="confirmed">Confirmed</option>
                </Select>
              </div>
            </div>

            <div className="formGroup">
              <label className="label">Transportation (Optional)</label>
              <Input
                value={form.transportation ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, transportation: e.target.value }))}
                placeholder="flight / train / bus / ferry / etc."
              />
            </div>

            <div className="formGroup">
              <label className="label">Notes (Optional)</label>
              <textarea
                className="textarea"
                value={form.notes ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Add any notes about this plan..."
              />
            </div>

            <div className="buttonGroup">
              <Button
                onClick={createPlan}
                disabled={!canSubmit || loading}
              >
                {loading ? "Creating..." : "Create Plan"}
              </Button>
            </div>
          </div>
        </section>

        <div className="divider" />

        <section>
          <div className={s.tableCard}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <h2 className="sectionTitle" style={{ marginBottom: 0 }}>
                Your Plans
              </h2>
              <div style={{ opacity: 0.6, fontSize: "0.9rem" }}>
                {loading ? "Loading…" : `${rows.length} plan${rows.length !== 1 ? "s" : ""}`}
              </div>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table className={s.staysTable}>
                <thead>
                  <tr>
                    <th>City</th>
                    <th>Country</th>
                    <th>Start</th>
                    <th>End</th>
                    <th>Status</th>
                    <th>Transport</th>
                    <th>Notes</th>
                    <th style={{ width: 80 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className={s.planRow}>
                      <td>{r.city}</td>
                      <td>{r.country_code}</td>
                      <td>{r.start_date}</td>
                      <td>{r.end_date}</td>
                      <td>
                        <span className={`${s.statusBadge} ${s[`badge-${r.status}`]}`}>
                          {r.status}
                        </span>
                      </td>
                      <td>{r.transportation ?? "-"}</td>
                      <td>{r.notes ? r.notes.substring(0, 50) : "-"}</td>
                      <td>
                        <Button
                          variant="delete"
                          onClick={() => deletePlan(r.id)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 && !loading && (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", padding: 32, opacity: 0.5 }}>
                        No plans yet. Create one to get started!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
