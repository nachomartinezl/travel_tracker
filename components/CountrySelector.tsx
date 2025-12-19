import { useState, useRef, useEffect } from "react";
import { COUNTRIES } from "@/utils/countries";
import styles from "./CountrySelector.module.css";

interface CountrySelectorProps {
  value: string;
  onChange: (countryCode: string) => void;
  label?: string;
}

export default function CountrySelector({
  value,
  onChange,
  label = "Country",
}: CountrySelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filtered, setFiltered] = useState(COUNTRIES);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedCountry = COUNTRIES.find((c) => c.code === value);

  useEffect(() => {
    const filtered = COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.code.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(filtered);
  }, [search]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [open]);

  return (
    <div className={styles.container} ref={containerRef}>
      {label && <label className={styles.label}>{label}</label>}
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.selectedText}>
          {selectedCountry ? `${selectedCountry.name} (${selectedCountry.code})` : "Select a country"}
        </span>
        <span className={styles.chevron}>{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className={styles.dropdown}>
          <input
            type="text"
            placeholder="Search country or code..."
            className={styles.searchInput}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
          <ul className={styles.options}>
            {filtered.length > 0 ? (
              filtered.map((country) => (
                <li key={country.code}>
                  <button
                    type="button"
                    className={`${styles.option} ${
                      value === country.code ? styles.selected : ""
                    }`}
                    onClick={() => {
                      onChange(country.code);
                      setOpen(false);
                      setSearch("");
                    }}
                  >
                    <span className={styles.countryName}>{country.name}</span>
                    <span className={styles.countryCode}>{country.code}</span>
                  </button>
                </li>
              ))
            ) : (
              <li className={styles.noResults}>No countries found</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
