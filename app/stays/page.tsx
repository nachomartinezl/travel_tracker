"use client";

import { useEffect, useState } from "react";
import CountrySelector from "@/components/CountrySelector";
import styles from "./Stays.module.css";

type Stay = {
  stay_id: string;
  property_name: string;
  city: string;
  country_code: string;
  start_date: string;
  end_date: string;
  status: string;
};

type Property = {
  id: string;
  name: string;
  city: string;
  country_code: string;
};

export default function StaysPage() {
  const [stays, setStays] = useState<Stay[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [query, setQuery] = useState("");
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  // form state
  const [propertyName, setPropertyName] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStays();
  }, []);

  async function fetchStays() {
    const result = await fetch("/api/stays").then((r) => r.json());
    setStays(result.data ?? []);
  }

  useEffect(() => {
    if (!query) {
      setProperties([]);
      return;
    }
    fetch(`/api/properties?query=${encodeURIComponent(query)}`)
      .then((r) => r.json())
      .then((r) => setProperties(r.data ?? []))
      .catch(() => setProperties([]));
  }, [query]);

  function selectProperty(property: Property) {
    setSelectedPropertyId(property.id);
    setSelectedProperty(property);
    setPropertyName(property.name);
    setCity(property.city);
    setCountry(property.country_code);
    setQuery("");
    setProperties([]);
  }

  function resetForm() {
    setSelectedPropertyId(null);
    setSelectedProperty(null);
    setPropertyName("");
    setCity("");
    setCountry("");
    setCheckIn("");
    setCheckOut("");
    setQuery("");
    setError("");
  }

  async function createStay() {
    if (!checkIn || !checkOut) {
      setError("Please select check-in and check-out dates");
      return;
    }
    if (checkOut <= checkIn) {
      setError("Check-out date must be after check-in date");
      return;
    }
    if (!propertyName || !city || !country) {
      setError("Please fill in all property details");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const body = selectedPropertyId
        ? { property_id: selectedPropertyId, stay: { check_in: checkIn, check_out: checkOut } }
        : {
            property: { name: propertyName, city, country_code: country },
            stay: { check_in: checkIn, check_out: checkOut },
          };

      const response = await fetch("/api/stays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create stay");
      }

      await fetchStays();
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }

  async function cancelStay(stayId: string) {
    if (!confirm("Are you sure you want to cancel this stay?")) return;

    try {
      const response = await fetch(`/api/stays/${stayId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });

      if (!response.ok) throw new Error("Failed to cancel stay");
      await fetchStays();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to cancel stay");
    }
  }

  return (
    <div className={styles.screen}>
      <div className={styles.container}>
        <h1 className={styles.title}>Stays</h1>

        {/* Create Stay Section */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Create New Stay</h2>

          <div className={styles.formCard}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Property</label>

              <div className={styles.propertyInputContainer}>
                <input
                  type="text"
                  className={styles.input}
                  placeholder="Search existing or enter new property name"
                  value={query || propertyName}
                  onChange={(e) => {
                    const v = e.target.value;
                    setQuery(v);
                    setPropertyName(v);
                    setSelectedPropertyId(null);
                    setSelectedProperty(null);
                  }}
                />

                {selectedProperty && (
                  <button
                    type="button"
                    className={styles.clearButton}
                    onClick={() => {
                      setSelectedPropertyId(null);
                      setSelectedProperty(null);
                      setPropertyName("");
                      setQuery("");
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>

              {query && properties.length > 0 && (
                <ul className={styles.searchResults}>
                  {properties.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        className={`${styles.resultItem} ${
                          selectedPropertyId === p.id ? styles.resultItemSelected : ""
                        }`}
                        onClick={() => selectProperty(p)}
                      >
                        <div>
                          <div className={styles.resultName}>{p.name}</div>
                          <div className={styles.resultCity}>
                            {p.city}, {p.country_code}
                          </div>
                        </div>
                        {selectedPropertyId === p.id && <span className={styles.checkmark}>✓</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {selectedProperty && (
                <div className={styles.selectedProperty}>
                  <div className={styles.selectedPropertyName}>{selectedProperty.name}</div>
                  <div className={styles.selectedPropertyLocation}>
                    {selectedProperty.city}, {selectedProperty.country_code}
                  </div>
                </div>
              )}
            </div>

            {!selectedPropertyId && (
              <div className={styles.formGroup}>
                <label className={styles.label}>Location Details</label>
                <div className={styles.twoColGrid}>
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                  <CountrySelector value={country} onChange={setCountry} />
                </div>
              </div>
            )}

            <div className={styles.formGroup}>
              <label className={styles.label}>Stay Dates</label>
              <div className={styles.datePickerContainer}>
                <div className={styles.dateInputWrapper}>
                  <label className={styles.dateLabel}>Check-in</label>
                  <input
                    type="date"
                    className={styles.dateInput}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                  />
                </div>
                <div className={styles.dateSeparator}>→</div>
                <div className={styles.dateInputWrapper}>
                  <label className={styles.dateLabel}>Check-out</label>
                  <input
                    type="date"
                    className={styles.dateInput}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {error && <div className={styles.errorMessage}>{error}</div>}

            <div className={styles.buttonGroup}>
              <button className={styles.primaryButton} onClick={createStay} disabled={loading}>
                {loading ? "Creating..." : "Create Stay"}
              </button>
              <button className={styles.secondaryButton} onClick={resetForm} type="button">
                Cancel
              </button>
            </div>
          </div>
        </div>

        <div className={styles.divider} />

        {/* Existing Stays Section */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Your Stays</h2>

          <div className={styles.tableCard}>
            {stays.length === 0 ? (
              <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>✈️</div>
                <p className={styles.emptyText}>No stays yet. Create one above to get started!</p>
              </div>
            ) : (
              <>
                {/* HEADER: 7 columns */}
                <div className={styles.staysHeaderGrid}>
                  <div className={styles.staysHeaderCell}>Property</div>
                  <div className={styles.staysHeaderCell}>City</div>
                  <div className={styles.staysHeaderCell}>Country</div>
                  <div className={styles.staysHeaderCell}>Check-in</div>
                  <div className={styles.staysHeaderCell}>Check-out</div>
                  <div className={styles.staysHeaderCell}>Status</div>
                  <div className={styles.staysHeaderCell}>Action</div>
                </div>

                <div className={styles.staysColumn}>
                  {[...stays]
                    .sort((a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime())
                    .map((s) => (
                      <div key={s.stay_id} className={styles.stayRowGridWrap}>
                        <div className={`${styles.stayRowGrid} ${styles[`status-${s.status}`]}`}>
                          {/* Property */}
                          <div className={styles.cellProperty}>
                            <div className={styles.stayProperty}>{s.property_name}</div>
                          </div>

                          {/* City */}
                          <div className={styles.cellText}>{s.city}</div>

                          {/* Country */}
                          <div className={styles.cellText}>{s.country_code}</div>

                          {/* Check-in */}
                          <div className={styles.cellDate}>
                            {new Date(s.start_date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              timeZone: "UTC",
                            })}
                          </div>

                          {/* Check-out */}
                          <div className={styles.cellDate}>
                            {new Date(s.end_date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              timeZone: "UTC",
                            })}
                          </div>

                          {/* Status */}
                          <div className={styles.cellStatus}>
                            <span className={`${styles.statusBadge} ${styles[`badge-${s.status}`]}`}>
                              {s.status}
                            </span>
                          </div>

                          {/* Action */}
                          <div className={styles.cellAction}>
                            {s.status !== "cancelled" &&
                              s.status !== "completed" &&
                              s.status !== "in_progress" && (
                                <button
                                  className={styles.cancelButton}
                                  onClick={() => cancelStay(s.stay_id)}
                                >
                                  Cancel
                                </button>
                              )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
