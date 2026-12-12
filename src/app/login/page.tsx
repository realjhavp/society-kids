import type { Metadata } from "next";
import { GoogleButton } from "./google-button";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;
  return (
    <div className="space-y-6 pt-10">
      <div>
        <h1 className="text-2xl font-bold">Coach sign in</h1>
        <p className="mt-1 text-slate-600">Parents don&apos;t need to sign in. They only use the link you share.</p>
      </div>
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">Sign in didn&apos;t work. Please try again.</p>}
      <GoogleButton />
    </div>
  );
}
