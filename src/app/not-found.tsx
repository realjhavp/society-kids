import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-lg flex-1 space-y-4 px-4 pt-16 text-center">
        <p className="text-6xl">🙈</p>
        <h1 className="text-3xl font-semibold">Oops, page not found</h1>
        <p className="text-stone-600">This link may be wrong, or the batch may have been removed. Please check with your coach.</p>
        <Link href="/" className="btn-primary">Go home</Link>
      </main>
      <SiteFooter />
    </>
  );
}
