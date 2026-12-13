import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible_Next({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Society Kids", template: "%s · Society Kids" },
  description: "The free back office for independent coaches who teach kids inside societies. Sign-ups, UPI fees, attendance and WhatsApp reminders. You keep your parents and 100% of your fees.",
  appleWebApp: { capable: true, title: "Society Kids", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#1f4e79", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${atkinson.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-cream text-stone-900">{children}</body>
    </html>
  );
}
