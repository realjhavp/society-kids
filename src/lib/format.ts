import type { FeePeriod } from "./types";

export function rupees(n: number) {
  return "₹" + n.toLocaleString("en-IN");
}

export function feeLabel(fee: number, period: FeePeriod) {
  return period === "month" ? `${rupees(fee)} / month` : rupees(fee);
}

export function dateLabel(d: string | null) {
  if (!d) return "";
  return new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function ageLabel(min: number | null, max: number | null) {
  if (min && max) return `Ages ${min}–${max}`;
  if (min) return `Ages ${min}+`;
  if (max) return `Up to age ${max}`;
  return "";
}

/** Keep the last 10 digits of an Indian mobile number. */
export function normalizePhone(raw: string) {
  return raw.replace(/\D/g, "").slice(-10);
}

export function isValidPhone(p: string) {
  return /^[6-9]\d{9}$/.test(p);
}

/** Today's date in India, as YYYY-MM-DD. */
export function todayIST() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

/** UPI deep link (opens GPay / PhonePe / Paytm etc. on the phone). */
export function upiLink(opts: { upiId: string; name: string; amount: number; note: string }) {
  const q = new URLSearchParams({
    pa: opts.upiId,
    pn: opts.name,
    am: opts.amount.toFixed(2),
    cu: "INR",
    tn: opts.note.slice(0, 50),
  });
  return `upi://pay?${q.toString().replace(/\+/g, "%20")}`;
}

/** WhatsApp link with a prefilled message. Without a phone it opens the contact picker. */
export function whatsappLink(text: string, phone?: string) {
  const to = phone ? "91" + normalizePhone(phone) : "";
  return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
}

export function slugify(s: string) {
  const base = s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${base || "program"}-${rand}`;
}
