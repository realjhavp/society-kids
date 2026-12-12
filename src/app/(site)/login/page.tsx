import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { GoogleButton } from "./google-button";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/2 size-96 -translate-x-1/2 rounded-full bg-amber-200/50 blur-3xl" />
      <div className="relative mx-auto max-w-md px-4 py-14">
        <div className="card space-y-6 p-8 text-center">
          <LogoMark className="mx-auto size-16" />
          <div>
            <h1 className="text-3xl font-bold">Welcome, coach!</h1>
            <p className="mt-2 text-stone-600">Sign in to manage your batches, fees and attendance.</p>
          </div>
          {error && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">Sign in didn&apos;t work. Please try again.</p>}
          <GoogleButton />
          <p className="rounded-2xl bg-pine-50 p-3 text-sm text-pine-900">
            👪 <b>Parents:</b> you don&apos;t need to sign in. Just use the link your coach shared.
          </p>
        </div>
        <p className="mt-6 text-center text-xs text-stone-500">
          By continuing you agree to our <Link href="/privacy" className="link">privacy policy</Link>.
        </p>
      </div>
    </div>
  );
}
