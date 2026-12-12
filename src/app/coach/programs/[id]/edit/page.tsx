import { PageHeader } from "@/components/page-header";
import { notFound } from "next/navigation";
import { requireCoach } from "@/lib/coach";
import { updateProgram } from "../../../actions";
import { ProgramForm } from "@/components/program-form";
import type { Program } from "@/lib/types";

export default async function EditProgram({ params }: PageProps<"/coach/programs/[id]/edit">) {
  const { id } = await params;
  const { supabase } = await requireCoach();
  const { data: program } = await supabase.from("programs").select("*").eq("id", id).maybeSingle<Program>();
  if (!program) notFound();
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader icon="✏️" eyebrow="Edit batch" title={program.title} back={{ href: `/coach/programs/${id}`, label: "Back to batch" }} />
      <ProgramForm action={updateProgram.bind(null, id)} program={program} />
    </div>
  );
}
