"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isValidPhone, normalizePhone } from "@/lib/format";

export type RegisterState = { error?: string };

export async function registerChild(slug: string, _: RegisterState, form: FormData): Promise<RegisterState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const phone = normalizePhone(get("parent_phone"));
  if (!get("child_name") || !get("parent_name")) return { error: "Please fill in your child's name and your name." };
  if (!isValidPhone(phone)) return { error: "Please enter a valid 10-digit mobile number." };
  const age = Number.parseInt(get("child_age"), 10);

  const supabase = await createClient();
  const { data: token, error } = await supabase.rpc("register_child", {
    p_slug: slug,
    p_child_name: get("child_name").slice(0, 80),
    p_child_age: Number.isFinite(age) && age >= 1 && age <= 18 ? age : null,
    p_parent_name: get("parent_name").slice(0, 80),
    p_parent_phone: phone,
    p_flat: get("flat"),
    p_notes: get("notes"),
  });
  if (error || !token) {
    const msg = error?.message ?? "";
    if (/full|closed|not found/i.test(msg)) return { error: msg };
    return { error: "Something went wrong. Please try again." };
  }
  redirect(`/r/${token}?new=1`);
}
