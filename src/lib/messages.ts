import { monthLabel, ONCE } from "./fees";
import { rupees } from "./format";

export function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function reminderText(opts: { parent: string; child: string; coach: string; title: string; fee: number; period: string; link: string }) {
  const when = opts.period === ONCE ? "" : ` for ${monthLabel(opts.period)}`;
  return `Hi ${opts.parent}, this is ${opts.coach}. A gentle reminder that ${opts.child}'s ${opts.title} fee of ${rupees(opts.fee)}${when} is due. You can pay by UPI here: ${opts.link} 🙏`;
}

/** The WhatsApp message a coach posts in the society group to share a batch. */
export function shareMessage(p: {
  title: string; society: string; schedule: string; start_date: string | null; venue: string;
  age_min: number | null; age_max: number | null; fee_rupees: number; fee_period: "month" | "one_time";
  seats: number | null; min_kids: number | null; started_at: string | null;
}, kidsSoFar: number, link: string) {
  const ages = p.age_min && p.age_max ? `Ages ${p.age_min} to ${p.age_max}` : p.age_min ? `Ages ${p.age_min}+` : p.age_max ? `Up to age ${p.age_max}` : "";
  const fee = `${rupees(p.fee_rupees)}${p.fee_period === "month" ? " / month" : ""}`;
  const start = p.start_date ? new Date(p.start_date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "";
  return [
    `🎉 ${p.title}${p.society ? ` at ${p.society}` : ""}`,
    p.schedule && `🗓️ ${p.schedule}${start ? `, from ${start}` : ""}`,
    p.venue && `📍 ${p.venue}`,
    ages && `👧 ${ages}`,
    `💰 ${fee}`,
    p.seats ? `Only ${p.seats} seats.` : "",
    !p.started_at && p.min_kids ? `✋ Starts once ${p.min_kids} kids join (${kidsSoFar} so far). No payment until it's on!` : "",
    `Register here: ${link}`,
  ].filter(Boolean).join("\n");
}
