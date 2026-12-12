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
    <div className="space-y-4">
      {first ? (
        <div className="space-y-1">
          <p className="text-sm font-bold text-brand-600">Step 3 of 3</p>
          <h1 className="text-2xl font-bold">Create your first batch</h1>
          <p className="text-sm text-stone-600">Just the basics. You can add more details any time.</p>
        </div>
      ) : (
        <h1 className="text-2xl font-bold">New batch or camp</h1>
      )}
      <ProgramForm action={createProgram} defaultSociety={last?.society ?? ""} />
    </div>
  );
}
