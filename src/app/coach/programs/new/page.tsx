import { PageHeader } from "@/components/page-header";
import type { Metadata } from "next";
import { requireCoach } from "@/lib/coach";
import { createProgram } from "../../actions";
import { ProgramForm } from "@/components/program-form";

export const metadata: Metadata = { title: "New batch or camp" };

export default async function NewProgram({ searchParams }: PageProps<"/coach/programs/new">) {
  const { first } = await searchParams;
  const { supabase } = await requireCoach();
  const { data: last } = await supabase.from("programs").select("society").order("created_at", { ascending: false }).limit(1).maybeSingle();
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {first ? (
        <PageHeader icon="🚀" eyebrow="Step 3 of 3" title="Create your first batch" subtitle="Just the basics. You can add more details any time." />
      ) : (
        <PageHeader icon="✨" title="New batch or camp" back={{ href: "/coach", label: "All batches" }} subtitle="Four quick answers and you get a sign-up link to share." />
      )}
      <ProgramForm action={createProgram} defaultSociety={last?.society ?? ""} />
    </div>
  );
}
