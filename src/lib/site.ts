// Contact details shown on /contact and in the footer. Leave empty to hide.
export const CONTACT = {
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@societykids.in",
  whatsapp: process.env.NEXT_PUBLIC_CONTACT_WHATSAPP || "9650567654", // 10-digit Indian mobile
};

export const INFO_LINKS = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/faq", label: "FAQs" },
  { href: "/about", label: "Why we built this" },
  { href: "/contact", label: "Contact us" },
  { href: "/privacy", label: "Privacy policy" },
] as const;

const ACTIVITY_EMOJI: [RegExp, string][] = [
  [/chess/i, "♟️"],
  [/danc|bharat|kathak|zumba/i, "💃"],
  [/art|draw|paint|craft|sketch/i, "🎨"],
  [/football|soccer/i, "⚽"],
  [/cricket/i, "🏏"],
  [/badminton/i, "🏸"],
  [/tennis/i, "🎾"],
  [/basket/i, "🏀"],
  [/swim/i, "🏊"],
  [/music|guitar|piano|keyboard|sing|vocal|drum|violin/i, "🎵"],
  [/yoga/i, "🧘"],
  [/skat/i, "🛼"],
  [/cod|robot|stem|science/i, "💻"],
  [/karate|taekwondo|martial|judo/i, "🥋"],
  [/abacus|math/i, "🧮"],
  [/drama|theat|act/i, "🎭"],
  [/read|story|phonics|english|spell/i, "📚"],
  [/gym|fitness|athlet|run/i, "🏃"],
  [/cook|bak/i, "🧁"],
];

export function activityEmoji(...text: (string | null | undefined)[]) {
  const s = text.filter(Boolean).join(" ");
  return ACTIVITY_EMOJI.find(([re]) => re.test(s))?.[1] ?? "⭐";
}
