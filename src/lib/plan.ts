import type { Coach } from "./types";

/** Where coaches pay for Pro. */
export const OWNER_UPI = "vedjha88@ybl";
export const OWNER_NAME = "Society Kids";
export const ADMIN_EMAIL = "realjhavp@gmail.com";

export const PLANS = [
  { months: 1, amount: 299, label: "Monthly", note: "₹299 a month" },
  { months: 12, amount: 2990, label: "Yearly", note: "₹2,990 a year, 2 months free" },
] as const;

function todayIST() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

/** Pro is active through the end of pro_until (IST). */
export function isPro(coach: Pick<Coach, "pro_until">) {
  return !!coach.pro_until && coach.pro_until >= todayIST();
}

export const PRO_FEATURES = [
  { title: "Payment receipts for parents", text: "A neat receipt with a number for every confirmed fee. Parents can save or print it." },
  { title: "Monthly income report", text: "Collected, expected and outstanding fees for every batch, month by month." },
  { title: "Spreadsheet export", text: "Download any month's fees as a CSV for your accounts or taxes." },
] as const;
