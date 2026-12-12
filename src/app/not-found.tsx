import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4 pt-10 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-slate-600">This link may be wrong or the batch may have been removed.</p>
      <Link href="/" className="text-indigo-600">Go home</Link>
    </div>
  );
}
