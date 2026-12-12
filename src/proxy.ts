import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Only coach pages and the auth callback need the session.
  matcher: ["/coach/:path*", "/auth/:path*", "/login"],
};
