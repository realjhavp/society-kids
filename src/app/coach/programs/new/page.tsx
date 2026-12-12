import type { Metadata } from "next";
import { requireCoach } from "@/lib/coach";
import { createProgram } from "../../actions";
import { ProgramForm } from "@/components/program-form";

export const metadata: Metadata = { title: "New batch or camp" };

export default async function NewProgram() {
  const { supabase } = await requireCoach();
  const { data: last } = await supabase.from("programs").select("society").order("created_at", { ascending: false }).limit(1).maybeSingle();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">New batch or camp</h1>
      <ProgramForm action={createProgram} defaultSociety={last?.society ?? ""} />
    </div>
  );
}
