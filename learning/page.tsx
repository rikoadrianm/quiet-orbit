"use client";

import React, { useMemo, useState } from "react";
import { BookOpen, Clock, Compass, Plus } from "lucide-react";
import {
  computeJourneyProgress,
  formatDurationMinutes,
  sortJourneysCalmly,
} from "@/domain/learning-rules";
import { JourneyStatus } from "@/domain/types";
import { JourneyDetailDrawer } from "@/components/learning/JourneyDetailDrawer";
import {
  EmptyState,
  JourneyStatusBadge,
  QuietButton,
  SanctuaryCard,
} from "@/components/ui/primitives";
import { useSanctuary } from "@/state/sanctuary-context";

export default function LearningJourneysPage() {
  const { snapshot, addJourney } = useSanctuary();

  const [statusFilter, setStatusFilter] = useState<JourneyStatus | "all">("all");
  const [selectedJourneyId, setSelectedJourneyId] = useState<string | null>(
    null
  );
  const [creating, setCreating] = useState(false);

  // Create form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Skill");
  const [motivation, setMotivation] = useState("");
  const [milestonesText, setMilestonesText] = useState("");

  const orderedJourneys = useMemo(() => {
    const sorted = sortJourneysCalmly(snapshot.journeys);
    if (statusFilter === "all") return sorted;
    return sorted.filter((j) => j.status === statusFilter);
  }, [snapshot.journeys, statusFilter]);

  const totalInvestedMinutes = useMemo(
    () =>
      snapshot.journeys.reduce(
        (sum, j) => sum + computeJourneyProgress(j).totalMinutes,
        0
      ),
    [snapshot.journeys]
  );

  const selectedJourney = useMemo(
    () => snapshot.journeys.find((j) => j.id === selectedJourneyId) ?? null,
    [snapshot.journeys, selectedJourneyId]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const initialMilestones = milestonesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const created = addJourney({
      title,
      category,
      motivation,
      status: "active",
      initialMilestones,
    });
    setTitle("");
    setMotivation("");
    setMilestonesText("");
    setCreating(false);
    setSelectedJourneyId(created.id);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif-editorial text-3xl font-normal tracking-tight text-[var(--text-primary)]">
            Learning Journeys
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Track anything you are curious about — coding, languages, art, or
            craft.{" "}
            <span className="font-mono-quiet">
              {formatDurationMinutes(totalInvestedMinutes)}
            </span>{" "}
            invested across {snapshot.journeys.length} journeys.
          </p>
        </div>

        <QuietButton
          variant="primary"
          size="md"
          onClick={() => setCreating((v) => !v)}
        >
          <Plus className="h-4 w-4" />
          {creating ? "Close Form" : "New Journey"}
        </QuietButton>
      </header>

      {/* Create Journey Panel */}
      {creating ? (
        <SanctuaryCard>
          <form onSubmit={handleCreate} className="space-y-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Begin a new learning path
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Topic or Skill
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., TypeScript Patterns, Acoustic Guitar, Economics"
                  className="mt-1 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Category
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Engineering, Creative..."
                  className="mt-1 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Why does this matter to you?
              </label>
              <input
                type="text"
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                placeholder="No external pressure — what sparks your curiosity?"
                className="mt-1 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Initial Milestones (optional, one per line)
              </label>
              <textarea
                rows={3}
                value={milestonesText}
                onChange={(e) => setMilestonesText(e.target.value)}
                placeholder={"Core fundamentals\nFirst tiny project\nReflect & consolidate"}
                className="mt-1 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <QuietButton
                type="button"
                variant="ghost"
                onClick={() => setCreating(false)}
              >
                Cancel
              </QuietButton>
              <QuietButton type="submit" variant="primary">
                Create Journey
              </QuietButton>
            </div>
          </form>
        </SanctuaryCard>
      ) : null}

      {/* Status Filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            { id: "all", label: "All Journeys" },
            { id: "active", label: "Active" },
            { id: "exploring", label: "Exploring" },
            { id: "resting", label: "Resting" },
            { id: "completed", label: "Completed" },
          ] as { id: JourneyStatus | "all"; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              statusFilter === tab.id
                ? "bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      {orderedJourneys.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title="A quiet blank page"
          description="Create a Learning Journey for anything you want to explore at your own unhurried pace."
          action={
            <QuietButton variant="primary" onClick={() => setCreating(true)}>
              <Plus className="h-4 w-4" />
              Start a Journey
            </QuietButton>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {orderedJourneys.map((journey) => {
            const summary = computeJourneyProgress(journey);
            const latestLog = journey.logs[0];

            return (
              <button
                key={journey.id}
                type="button"
                onClick={() => setSelectedJourneyId(journey.id)}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 text-left transition-colors hover:border-[var(--accent-primary)]/50 cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                        {journey.category}
                      </span>
                      <h2 className="mt-0.5 text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                        {journey.title}
                      </h2>
                    </div>
                    <JourneyStatusBadge status={journey.status} />
                  </div>

                  {journey.motivation ? (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {journey.motivation}
                    </p>
                  ) : null}
                </div>

                <div className="mt-5 space-y-3">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1">
                        <Compass className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        {summary.completedMilestones}/{summary.totalMilestones}{" "}
                        milestones
                      </span>
                      <span className="font-mono-quiet inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[var(--text-muted)]" />
                        {summary.totalHoursLabel} · {summary.percentComplete}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                        style={{ width: `${summary.percentComplete}%` }}
                      />
                    </div>
                  </div>

                  {latestLog ? (
                    <p className="truncate rounded-xl bg-[var(--bg-canvas)] px-3 py-2 text-[11px] text-[var(--text-muted)]">
                      Last step ({latestLog.date}): {latestLog.note}
                    </p>
                  ) : (
                    <p className="rounded-xl bg-[var(--bg-canvas)] px-3 py-2 text-[11px] text-[var(--text-muted)]">
                      Click to add milestones or log your first step.
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <JourneyDetailDrawer
        journey={selectedJourney}
        onClose={() => setSelectedJourneyId(null)}
      />
    </div>
  );
}
