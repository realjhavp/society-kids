import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });
const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "Society Kids", template: "%s · Society Kids" },
  description: "The free back office for independent coaches who teach kids inside societies. Sign-ups, UPI fees, attendance and WhatsApp reminders. You keep your parents and 100% of your fees.",
  appleWebApp: { capable: true, title: "Society Kids", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#fb6a43", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${nunito.variable} ${fredoka.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-cream text-stone-900">{children}</body>
    </html>
  );
}
