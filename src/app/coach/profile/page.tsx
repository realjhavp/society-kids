import type { Metadata } from "next";
import { requireCoach } from "@/lib/coach";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Your profile" };

export default async function ProfilePage() {
  const { coach } = await requireCoach();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Your profile</h1>
      <p className="text-sm text-slate-600">Parents pay straight to this UPI ID. Your number is shown so they can reach you.</p>
      <ProfileForm coach={coach} />
    </div>
  );
}
