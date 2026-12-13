import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import "./globals.css";
import { THEME_SCRIPT } from "@/components/theme-toggle";

const atkinson = Atkinson_Hyperlegible_Next({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Society Kids", template: "%s · Society Kids" },
  description: "The free back office for independent coaches who teach kids inside societies. Sign-ups, UPI fees, attendance and WhatsApp reminders. You keep your parents and 100% of your fees.",
  appleWebApp: { capable: true, title: "Society Kids", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#1f4e79", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${atkinson.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-cream text-stone-900">
        <a href="#main" className="sr-only z-50 rounded-xl bg-surface px-4 py-2 font-bold text-brand-700 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
