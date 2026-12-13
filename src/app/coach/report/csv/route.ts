import { NextResponse, type NextRequest } from "next/server";
import { requireCoach } from "@/lib/coach";
import { currentMonthIST, isMonth } from "@/lib/fees";
import { isPro } from "@/lib/plan";
import { loadReport } from "@/lib/report";

const cell = (v: string | number) => {
  const s = String(v);
  // Quote everything and neutralise spreadsheet formulas.
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

export async function GET(req: NextRequest) {
  const { supabase, coach } = await requireCoach();
  if (!isPro(coach)) return NextResponse.redirect(new URL("/coach/plan", req.url));
  const m = req.nextUrl.searchParams.get("month");
  const month = isMonth(m) ? m : currentMonthIST();
  const { lines } = await loadReport(supabase, month);
  const header = ["Batch", "Child", "Parent", "Phone", "Period", "Amount", "Status", "Paid on", "UPI reference"];
  const rows = lines.map((l) => [
    l.program.title, l.enrollment.child_name, l.enrollment.parent_name, l.enrollment.parent_phone,
    l.period === "once" ? "One-time" : l.period, l.amount, l.status,
    l.payment?.paid_at ? l.payment.paid_at.slice(0, 10) : "", l.payment?.ref ?? "",
  ]);
  const csv = [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  return new NextResponse("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="society-kids-fees-${month}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
