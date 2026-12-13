import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Society Kids", template: "%s · Society Kids" },
  description: "The free back office for independent coaches who teach kids inside societies. Sign-ups, UPI fees, attendance and WhatsApp reminders. You keep your parents and 100% of your fees.",
  appleWebApp: { capable: true, title: "Society Kids", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#34557e", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-cream text-stone-900">{children}</body>
    </html>
  );
}
