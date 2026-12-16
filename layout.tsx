import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { SanctuaryProvider } from "@/state/sanctuary-context";
import "./globals.css";

export const metadata: Metadata = {
  title: "QuietOrbit — Personal Sanctuary Dashboard",
  description:
    "A calm, introvert-friendly workspace for energy-aware tasks, lifelong learning journeys, and quiet focus.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <SanctuaryProvider>
          <AppShell>{children}</AppShell>
        </SanctuaryProvider>
      </body>
    </html>
  );
}
