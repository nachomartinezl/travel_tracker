export function getFlagEmoji(countryCode: string) {
  if (!countryCode) return "🏳️";
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

// "Oct 5"
export function formatDateShort(dateString: string) {
  if (!dateString) return "";
  const [y, m, d] = dateString.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// "Oct 5" with year below
export function formatDateWithYear(dateString: string) {
  if (!dateString) return "";
  const [y, m, d] = dateString.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const monthDay = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return { monthDay, year: y.toString() };
}

// "Dec 22"
export function formatCheckoutDate(dateString: string) {
  if (!dateString) return "";
  const [y, m, d] = dateString.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// "Oct 5 - 10"
export function formatDateRange(start: string, end: string) {
  const s = new Date(start + "T00:00:00");
  const e = new Date(end + "T00:00:00");
  const sStr = s.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const eStr = e.toLocaleDateString("en-US", { day: "numeric" });
  return `${sStr} – ${eStr}`;
}

export function getDaysRemaining(endDateStr: string) {
  const today = new Date();
  today.setHours(0,0,0,0);
  const [y,m,d] = endDateStr.split("-").map(Number);
  const end = new Date(y, m-1, d);
  return Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getNights(startDateStr: string, endDateStr: string) {
  const [sy, sm, sd] = startDateStr.split("-").map(Number);
  const [ey, em, ed] = endDateStr.split("-").map(Number);
  const start = new Date(sy, sm - 1, sd);
  const end = new Date(ey, em - 1, ed);
  return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}