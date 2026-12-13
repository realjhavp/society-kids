import { PageHeader } from "@/components/page-header";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCoach } from "@/lib/coach";
import { dateLabel, todayIST, whatsappLink } from "@/lib/format";
import type { Enrollment, Program } from "@/lib/types";
import { SubmitButton } from "@/components/submit-button";
import { saveAttendance } from "../../../actions";

export default async function AttendancePage({ params, searchParams }: PageProps<"/coach/programs/[id]/attendance">) {
  const { id } = await params;
  const sp = await searchParams;
  const day = typeof sp.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.day) ? sp.day : todayIST();
  const saved = sp.saved === "1";
  const { supabase } = await requireCoach();

  const [{ data: program }, { data: enrollments }, { data: marks }] = await Promise.all([
    supabase.from("programs").select("*").eq("id", id).maybeSingle<Program>(),
    supabase.from("enrollments").select("*").eq("program_id", id).eq("status", "active").order("child_name"),
    supabase.from("attendance").select("enrollment_id, present").eq("program_id", id).eq("day", day),
  ]);
  if (!program) notFound();
  const kids = (enrollments ?? []) as Enrollment[];
  const marked = new Map((marks ?? []).map((m) => [m.enrollment_id as string, m.present as boolean]));
  const isMarked = marked.size > 0;
  const absent = kids.filter((k) => marked.get(k.id) === false);

  return (
    <div className="space-y-4">
      <PageHeader icon="🙋" title="Attendance" back={{ href: `/coach/programs/${id}`, label: program.title }} subtitle={`${kids.length} kids · ${dateLabel(day)}`} />

      <form className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <label className="label" htmlFor="day">Date</label>
          <input id="day" name="day" type="date" defaultValue={day} className="input min-w-0" />
        </div>
        <button className="btn-secondary">Go</button>
      </form>

      {saved && <p className="rounded-2xl bg-green-50 p-3 text-sm font-semibold text-green-800 ring-1 ring-green-200">Saved attendance for {dateLabel(day)}.</p>}

      {kids.length === 0 ? (
        <p className="text-sm text-stone-500">No kids registered yet.</p>
      ) : (
        <form action={saveAttendance.bind(null, id, day)} className="space-y-3">
          <p className="text-sm text-stone-600">Tick the kids who came{isMarked ? "" : ". Everyone starts ticked"}.</p>
          <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-3">
            {kids.map((k) => (
              <li key={k.id}>
                <input type="hidden" name="enrollment_id" value={k.id} />
                <label className="card flex cursor-pointer items-center gap-3 has-[:checked]:bg-green-50 has-[:checked]:ring-green-300">
                  <input type="checkbox" name="present" value={k.id} defaultChecked={marked.get(k.id) ?? true} className="size-6 accent-green-600" />
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800">{k.child_name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
                  <span className="font-medium">{k.child_name}</span>
                  <span className="ml-auto text-xs text-stone-500">{k.flat}</span>
                </label>
              </li>
            ))}
          </ul>
          <SubmitButton>Save attendance</SubmitButton>
        </form>
      )}

      {absent.length > 0 && (
        <section className="card space-y-2">
          <h2 className="font-semibold">Absent today ({absent.length})</h2>
          {absent.map((k) => (
            <a
              key={k.id}
              target="_blank"
              rel="noreferrer"
              className="btn-whatsapp w-full py-2"
              href={whatsappLink(`Hi ${k.parent_name}, we missed ${k.child_name} at ${program.title} today (${dateLabel(day)}). Hope all is well! 🙂`, k.parent_phone)}
            >
              Message {k.parent_name}
            </a>
          ))}
        </section>
      )}
    </div>
  );
}
