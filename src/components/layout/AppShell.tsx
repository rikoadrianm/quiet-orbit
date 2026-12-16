"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BookOpen, CheckSquare, Compass, Focus, Settings } from "lucide-react";

const links = [
  { href: "/", label: "Sanctuary", Icon: Compass },
  { href: "/tasks", label: "Tasks", Icon: CheckSquare },
  { href: "/learning", label: "Learning", Icon: BookOpen },
  { href: "/focus", label: "Focus", Icon: Focus },
  { href: "/settings", label: "Settings", Icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return <div className="mx-auto min-h-screen max-w-7xl md:grid md:grid-cols-[13rem_minmax(0,1fr)]">
    <header className="border-b border-[var(--border-soft)] px-4 py-4 md:border-r md:border-b-0 md:px-5 md:py-8">
      <Link href="/" className="font-serif-editorial text-2xl">QuietOrbit</Link>
      <nav aria-label="Workspace" className="mt-4 flex flex-wrap gap-1 md:mt-8 md:flex-col">
        {links.map(({ href, label, Icon }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] aria-[current=page]:bg-[var(--accent-soft)] aria-[current=page]:text-[var(--text-primary)] md:px-3 md:text-sm"><Icon className="h-4 w-4" aria-hidden="true" />{label}</Link>)}
      </nav>
    </header>
    <main className="min-w-0 px-4 py-6 sm:px-7 md:py-8">{children}</main>
  </div>;
}
