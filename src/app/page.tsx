"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BatteryLow,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Feather,
  Flame,
  Plus,
  Sparkles,
  Star,
  Timer,
} from "lucide-react";
import {
  computeJourneyProgress,
  formatDurationMinutes,
  getRecentLearningMinutes,
  sortJourneysCalmly,
} from "@/domain/learning-rules";
import { getTodayIsoDate } from "@/domain/schema";
import {
  getGentleRecommendedTasks,
  getTodayTop3Tasks,
} from "@/domain/task-rules";
import { EnergyLevel } from "@/domain/types";
import {
  EnergyBadge,
  JourneyStatusBadge,
  QuietButton,
  SanctuaryCard,
} from "@/components/ui/primitives";
import { useSanctuary } from "@/state/sanctuary-context";

function getCalmGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Quiet morning";
  if (hour < 17) return "Gentle afternoon";
  return "Peaceful evening";
}

function formatReadableDate(): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());
}

const ENERGY_OPTIONS: {
  value: EnergyLevel;
  label: string;
  hint: string;
  icon: React.ReactNode;
}[] = [
  {
    value: "low",
    label: "Low Battery",
    hint: "Only small, gentle wins",
    icon: <BatteryLow className="h-4 w-4" />,
  },
  {
    value: "steady",
    label: "Steady",
    hint: "Calm sustainable pace",
    icon: <Feather className="h-4 w-4" />,
  },
  {
    value: "deep",
    label: "Deep Flow",
    hint: "Ready for focused thinking",
    icon: <Sparkles className="h-4 w-4" />,
  },
];

export default function SanctuaryOverviewPage() {
  const {
    snapshot,
    hydrated,
    updatePreferences,
    toggleTaskComplete,
    addTask,
    addLearningLog,
    updateReflection,
  } = useSanctuary();

  const [quickTaskTitle, setQuickTaskTitle] = useState("");
  const [loggingJourneyId, setLoggingJourneyId] = useState<string | null>(null);
  const [logMinutes, setLogMinutes] = useState(20);
  const [logNote, setLogNote] = useState("");

  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const top3Tasks = useMemo(
    () => getTodayTop3Tasks(snapshot.tasks),
    [snapshot.tasks]
  );

  const energyMatchedTasks = useMemo(
    () =>
      getGentleRecommendedTasks(
        snapshot.tasks.filter((t) => !t.isTodayTop3),
        snapshot.preferences.currentEnergy,
        4
      ),
    [snapshot.tasks, snapshot.preferences.currentEnergy]
  );

  const activeJourneys = useMemo(
    () =>
      sortJourneysCalmly(snapshot.journeys)
        .filter((j) => j.status === "active" || j.status === "exploring")
        .slice(0, 3),
    [snapshot.journeys]
  );

  const recentLearningMinutes = useMemo(
    () => getRecentLearningMinutes(snapshot.journeys, todayIso, 7),
    [snapshot.journeys, todayIso]
  );

  const openCount = snapshot.tasks.filter((t) => t.status === "open").length;

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = quickTaskTitle.trim();
    if (!clean) return;
    addTask({
      title: clean,
      energy: snapshot.preferences.currentEnergy,
      targetDate: todayIso,
    });
    setQuickTaskTitle("");
  };

  const handleQuickLogSubmit = (e: React.FormEvent, journeyId: string) => {
    e.preventDefault();
    if (!logNote.trim()) return;
    addLearningLog(journeyId, {
      minutes: logMinutes,
      note: logNote,
    });
    setLogNote("");
    setLogMinutes(20);
    setLoggingJourneyId(null);
  };

  return (
    <div className="space-y-6">
      {/* Calm Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            {formatReadableDate()}
          </p>
          <h1 className="font-serif-editorial mt-1 text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {getCalmGreeting()},{" "}
            {hydrated ? snapshot.preferences.displayName : "Traveler"}.
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Move at your own rhythm.{" "}
            {hydrated
              ? `${openCount} open intentions · ${formatDurationMinutes(
                  recentLearningMinutes
                )} learned in the last 7 days.`
              : "Preparing your quiet space..."}
          </p>
        </div>

        <Link href="/focus">
          <QuietButton variant="primary" size="md">
            <Timer className="h-4 w-4" />
            Enter Focus Room
          </QuietButton>
        </Link>
      </header>

      {/* Energy Check-In */}
      <SanctuaryCard>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              How is your energy right now?
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              QuietOrbit gently filters task suggestions to match your current
              cognitive battery.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {ENERGY_OPTIONS.map((option) => {
              const selected =
                snapshot.preferences.currentEnergy === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    updatePreferences({ currentEnergy: option.value })
                  }
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                      : "border-[var(--border-soft)] bg-[var(--bg-canvas)]/60 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  <span className="shrink-0">{option.icon}</span>
                  <span>
                    <span className="block text-xs font-semibold">
                      {option.label}
                    </span>
                    <span className="block text-[11px] opacity-80">
                      {option.hint}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </SanctuaryCard>

      {/* Two-Column Calm Grid: Today's Top 3 + Active Learning */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Tasks & Top 3 */}
        <div className="space-y-6 lg:col-span-7">
          <SanctuaryCard>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-[var(--accent-warm)]" />
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Today&apos;s Top {snapshot.preferences.dailyFocusCap}
                </h2>
              </div>
              <Link
                href="/tasks"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline"
              >
                Manage tasks <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Keep today light. Completing even one intentional priority is enough.
            </p>

            <div className="mt-4 space-y-2">
              {top3Tasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border-soft)] p-4 text-center text-xs text-[var(--text-muted)]">
                  No tasks pinned for today yet. Star any task in{" "}
                  <Link
                    href="/tasks"
                    className="text-[var(--accent-primary)] underline"
                  >
                    Tasks & Intentions
                  </Link>{" "}
                  to bring it here.
                </div>
              ) : (
                top3Tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)]/50 px-3.5 py-3 transition-colors hover:bg-[var(--bg-subtle)]/50"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskComplete(task.id)}
                      className="flex flex-1 items-start gap-3 text-left cursor-pointer"
                    >
                      {task.status === "completed" ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                      )}
                      <div>
                        <p
                          className={`text-sm ${
                            task.status === "completed"
                              ? "text-[var(--text-muted)] line-through"
                              : "font-medium text-[var(--text-primary)]"
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <EnergyBadge energy={task.energy} />
                          <span className="font-mono-quiet text-[11px] text-[var(--text-muted)]">
                            {task.duration}
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            · {task.tag}
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Gentle Quick Capture */}
            <form onSubmit={handleQuickAdd} className="mt-4 flex gap-2">
              <input
                type="text"
                value={quickTaskTitle}
                onChange={(e) => setQuickTaskTitle(e.target.value)}
                placeholder="Capture a quiet task for later..."
                className="flex-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              <QuietButton type="submit" variant="secondary" size="md">
                <Plus className="h-4 w-4" />
                Add
              </QuietButton>
            </form>
          </SanctuaryCard>

          {/* Energy-matched suggestions */}
          <SanctuaryCard>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Fitting your current energy
              </h2>
              <EnergyBadge energy={snapshot.preferences.currentEnergy} />
            </div>
            <div className="mt-3 space-y-2">
              {energyMatchedTasks.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Everything matching this energy level is already in your Top{" "}
                  {snapshot.preferences.dailyFocusCap} or completed.
                </p>
              ) : (
                energyMatchedTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-soft)] px-3.5 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskComplete(task.id)}
                      className="flex flex-1 items-center gap-2.5 text-left cursor-pointer"
                    >
                      <Circle className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                      <span className="text-sm text-[var(--text-primary)]">
                        {task.title}
                      </span>
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-quiet text-xs text-[var(--text-muted)]">
                        {task.duration}
                      </span>
                      <EnergyBadge energy={task.energy} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </SanctuaryCard>
        </div>

        {/* Right: Learning Pulse & Quiet Reflection */}
        <div className="space-y-6 lg:col-span-5">
          <SanctuaryCard>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" />
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Learning Pulse
                </h2>
              </div>
              <Link
                href="/learning"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline"
              >
                All journeys <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Small, unhurried steps compound over months.
            </p>

            <div className="mt-4 space-y-3">
              {activeJourneys.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border-soft)] p-4 text-center text-xs text-[var(--text-muted)]">
                  Start your first{" "}
                  <Link
                    href="/learning"
                    className="text-[var(--accent-primary)] underline"
                  >
                    Learning Journey
                  </Link>{" "}
                  for any skill or topic.
                </div>
              ) : (
                activeJourneys.map((journey) => {
                  const summary = computeJourneyProgress(journey);
                  const isLogging = loggingJourneyId === journey.id;

                  return (
                    <div
                      key={journey.id}
                      className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)]/50 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-medium uppercase tracking-wide text-[var(--text-muted)]">
                            {journey.category}
                          </span>
                          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                            {journey.title}
                          </h3>
                        </div>
                        <JourneyStatusBadge status={journey.status} />
                      </div>

                      <div className="mt-3">
                        <div className="mb-1 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                          <span>
                            {summary.completedMilestones}/
                            {summary.totalMilestones} milestones
                          </span>
                          <span className="font-mono-quiet">
                            {summary.percentComplete}% · {summary.totalHoursLabel}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                          <div
                            className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                            style={{ width: `${summary.percentComplete}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() =>
                            setLoggingJourneyId(isLogging ? null : journey.id)
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          {isLogging ? "Cancel" : "Log a small step"}
                        </button>
                        <Link
                          href="/learning"
                          className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                          Open details
                        </Link>
                      </div>

                      {isLogging ? (
                        <form
                          onSubmit={(e) => handleQuickLogSubmit(e, journey.id)}
                          className="mt-3 space-y-2 border-t border-[var(--border-soft)] pt-3"
                        >
                          <div className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                            <input
                              type="number"
                              min={1}
                              max={600}
                              value={logMinutes}
                              onChange={(e) =>
                                setLogMinutes(Number(e.target.value) || 15)
                              }
                              className="font-mono-quiet w-20 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2 py-1 text-xs focus:border-[var(--accent-primary)] focus:outline-none"
                            />
                            <span className="text-xs text-[var(--text-muted)]">
                              minutes
                            </span>
                          </div>
                          <input
                            type="text"
                            required
                            value={logNote}
                            onChange={(e) => setLogNote(e.target.value)}
                            placeholder="What did you explore or notice?"
                            className="w-full rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs focus:border-[var(--accent-primary)] focus:outline-none"
                          />
                          <QuietButton type="submit" variant="primary" size="sm">
                            Save Step
                          </QuietButton>
                        </form>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </SanctuaryCard>

          {/* Quiet Daily Reflection */}
          <SanctuaryCard>
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[var(--accent-warm)]" />
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Quiet Scratchpad
              </h2>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Unload a thought, intention, or calm observation. Saved locally as
              you type.
            </p>
            <textarea
              rows={4}
              value={snapshot.dailyReflection.content}
              onChange={(e) => updateReflection(e.target.value)}
              placeholder="What feels worth protecting your attention for today?"
              className="font-serif-editorial mt-3 w-full resize-none rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)]/70 p-3 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </SanctuaryCard>
        </div>
      </div>
    </div>
  );
}
