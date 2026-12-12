import Link from "next/link";

export default function CoachLayout({ children }: LayoutProps<"/coach">) {
  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <Link href="/coach" className="text-lg font-bold text-indigo-700">Society Kids</Link>
        <nav className="flex items-center gap-3 text-sm text-slate-600">
          <Link href="/coach/profile">Profile</Link>
          <form action="/auth/signout" method="post">
            <button type="submit">Sign out</button>
          </form>
        </nav>
      </header>
      {children}
    </div>
  );
}
