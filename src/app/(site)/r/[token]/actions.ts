"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function claimPayment(
  token: string,
  period: string,
  _: { error?: string },
  form: FormData,
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("claim_payment", {
    p_token: token,
    p_period: period,
    p_ref: String(form.get("ref") ?? ""),
  });
  if (error) return { error: "Couldn't save that. Please try again." };
  revalidatePath(`/r/${token}`);
  return {};
}
