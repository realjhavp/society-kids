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
