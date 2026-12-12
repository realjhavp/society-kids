import type { Metadata } from "next";
import { requireCoach } from "@/lib/coach";
import { WelcomeWizard } from "./wizard";

export const metadata: Metadata = { title: "Welcome" };

export default async function WelcomePage() {
  const { coach } = await requireCoach();
  return <WelcomeWizard coach={coach} />;
}
