import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCoach, siteUrl } from "@/lib/coach";
import { whatsappLink } from "@/lib/format";
import { shareMessage } from "@/lib/messages";
import { activityEmoji } from "@/lib/site";
import type { Program } from "@/lib/types";
import { CopyButton } from "@/components/copy-button";
import { Confetti } from "@/components/confetti";

export const metadata: Metadata = { title: "Your batch is ready" };

export default async function ReadyPage({ params }: PageProps<"/coach/programs/[id]/ready">) {
  const { id } = await params;
  const { supabase } = await requireCoach();
  const { data: program } = await supabase.from("programs").select("*").eq("id", id).maybeSingle<Program>();
  if (!program) notFound();
  const link = `${await siteUrl()}/p/${program.slug}`;
  const text = shareMessage(program, 0, link);

  return (
    <div className="mx-auto max-w-md space-y-5">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-amber-50 to-brand-50 px-5 pt-8 pb-6 text-center ring-1 ring-brand-200">
        <Confetti />
        <p className="float inline-block text-6xl">{activityEmoji(program.activity, program.title)}</p>
        <h1 className="mt-2 text-3xl font-bold">Your batch is ready!</h1>
        <p className="mt-1 text-stone-600">Now share it in your society&apos;s WhatsApp group. Parents sign up from the link.</p>
      </section>

      <section className="space-y-2">
        <p className="text-sm font-bold text-stone-500">Message preview</p>
        <div className="relative rounded-3xl rounded-tl-md bg-[#dcf8c6] p-4 text-sm whitespace-pre-line text-stone-800 shadow-sm">
          {text}
        </div>
      </section>

      <a href={whatsappLink(text)} target="_blank" rel="noreferrer" className="btn-whatsapp w-full py-4 text-base">💬 Share on WhatsApp</a>
      <div className="grid grid-cols-2 gap-2">
        <CopyButton text={link} label="🔗 Copy link" />
        <Link href={`/p/${program.slug}`} className="btn-secondary">👀 Preview page</Link>
      </div>
      <Link href={`/coach/programs/${program.id}`} className="block py-2 text-center text-sm font-bold text-stone-500">Go to my batch →</Link>
    </div>
  );
}
