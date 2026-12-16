import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { EnergyLevel, JourneyStatus } from "@/domain/types";

const buttonStyles = {
  primary: "bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-primary-hover)] dark:text-[#161917]",
  secondary: "border border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)]",
  ghost: "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]",
};

export function QuietButton({ variant = "secondary", size = "md", type = "button", className = "", ...props }: ComponentPropsWithoutRef<"button"> & { variant?: keyof typeof buttonStyles; size?: "sm" | "md" }) {
  return <button {...props} type={type} className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] disabled:opacity-50 ${size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"} ${buttonStyles[variant]} ${className}`} />;
}

export function SanctuaryCard({ className = "", ...props }: ComponentPropsWithoutRef<"section">) {
  return <section {...props} className={`rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 ${className}`} />;
}

const energyLabels: Record<EnergyLevel, string> = { low: "Low", steady: "Steady", deep: "Deep" };

export function EnergyBadge({ energy }: { energy: EnergyLevel }) {
  return <span className="rounded-full px-2.5 py-1 text-xs font-medium" style={{ backgroundColor: `var(--energy-${energy}-bg)`, color: `var(--energy-${energy}-text)` }}>{energyLabels[energy]}</span>;
}

export function JourneyStatusBadge({ status }: { status: JourneyStatus }) {
  return <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium capitalize text-[var(--text-secondary)]">{status}</span>;
}

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) {
  return <SanctuaryCard className="space-y-3 text-center">
    <div className="flex justify-center text-[var(--accent-primary)]" aria-hidden="true">{icon}</div>
    <h2 className="font-serif-editorial text-xl">{title}</h2>
    <p className="text-sm text-[var(--text-secondary)]">{description}</p>
    {action}
  </SanctuaryCard>;
}
