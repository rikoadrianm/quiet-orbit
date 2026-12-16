"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { FocusMode } from "@/domain/types";
import { QuietButton, SanctuaryCard } from "@/components/ui/primitives";
import { useSanctuary } from "@/state/sanctuary-context";

const MODE_CONFIG: Record<
  FocusMode,
  { label: string; seconds: number | null; description: string }
> = {
  pomodoro_25: {
    label: "25m Gentle Block",
    seconds: 25 * 60,
    description: "Short, low-pressure focus sprint.",
  },
  deep_45: {
    label: "45m Deep Immersion",
    seconds: 45 * 60,
    description: "Unhurried solo deep work.",
  },
  open_flow: {
    label: "Open Flow",
    seconds: null,
    description: "Count up quietly without a countdown.",
  },
};

function playSoftChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.5);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function FocusRoomPage() {
  const { snapshot, updatePreferences, recordFocusSession } = useSanctuary();

  const [mode, setMode] = useState<FocusMode>("pomodoro_25");
  const [running, setRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [linkedTaskId, setLinkedTaskId] = useState<string>("");
  const [linkedJourneyId, setLinkedJourneyId] = useState<string>("");
  const [sessionNote, setSessionNote] = useState("");
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const targetSeconds = MODE_CONFIG[mode].seconds;
  const openTasks = useMemo(
    () => snapshot.tasks.filter((t) => t.status === "open"),
    [snapshot.tasks]
  );
  const activeJourneys = useMemo(
    () => snapshot.journeys.filter((j) => j.status !== "completed"),
    [snapshot.journeys]
  );

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (targetSeconds !== null && next >= targetSeconds) {
          setRunning(false);
          if (snapshot.preferences.soundEnabled) {
            playSoftChime();
          }
          return targetSeconds;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, targetSeconds, snapshot.preferences.soundEnabled]);

  const handleModeChange = (nextMode: FocusMode) => {
    setRunning(false);
    setElapsedSeconds(0);
    setMode(nextMode);
    setSavedNotice(null);
  };

  const handleReset = () => {
    setRunning(false);
    setElapsedSeconds(0);
  };

  const handleCompleteAndSave = () => {
    setRunning(false);
    const loggedMinutes = Math.max(
      1,
      Math.round(elapsedSeconds / 60) ||
        (targetSeconds ? Math.round(targetSeconds / 60) : 15)
    );
    recordFocusSession({
      mode,
      durationMinutes: loggedMinutes,
      linkedTaskId: linkedTaskId || null,
      linkedJourneyId: linkedJourneyId || null,
      note: sessionNote,
    });
    setElapsedSeconds(0);
    setSessionNote("");
    setSavedNotice(
      linkedJourneyId
        ? `Saved ${loggedMinutes}m focus session & added it to your Learning Journey log.`
        : `Saved ${loggedMinutes}m focus session quietly.`
    );
    setTimeout(() => setSavedNotice(null), 5000);
  };

  const displaySeconds =
    targetSeconds !== null
      ? Math.max(0, targetSeconds - elapsedSeconds)
      : elapsedSeconds;

  const progressRatio =
    targetSeconds !== null && targetSeconds > 0
      ? Math.min(1, elapsedSeconds / targetSeconds)
      : (elapsedSeconds % 60) / 60;

  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif-editorial text-3xl font-normal tracking-tight text-[var(--text-primary)]">
            Focus Room
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            A calm, distraction-free timer. Link a Learning Journey to log
            study time automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            updatePreferences({
              soundEnabled: !snapshot.preferences.soundEnabled,
            })
          }
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
        >
          {snapshot.preferences.soundEnabled ? (
            <>
              <Volume2 className="h-4 w-4 text-[var(--accent-primary)]" />
              Soft chime on
            </>
          ) : (
            <>
              <VolumeX className="h-4 w-4" />
              Silent mode
            </>
          )}
        </button>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Timer Card */}
        <SanctuaryCard className="flex flex-col items-center justify-center py-8 lg:col-span-7">
          <div className="flex flex-wrap justify-center gap-1.5">
            {(Object.keys(MODE_CONFIG) as FocusMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleModeChange(m)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  mode === m
                    ? "bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                {MODE_CONFIG[m].label}
              </button>
            ))}
          </div>

          <p className="mt-2 text-xs text-[var(--text-muted)]">
            {MODE_CONFIG[mode].description}
          </p>

          {/* Breathing Ring */}
          <div className="relative my-8 flex h-52 w-52 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="var(--border-soft)"
                strokeWidth="6"
              />
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute text-center">
              <span className="font-mono-quiet text-4xl font-medium tracking-tight text-[var(--text-primary)]">
                {formatClock(displaySeconds)}
              </span>
              <span className="mt-1 block text-[11px] text-[var(--text-muted)]">
                {running ? "Quietly focusing..." : "Ready when you are"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <QuietButton
              variant="primary"
              size="md"
              onClick={() => setRunning((r) => !r)}
            >
              {running ? (
                <>
                  <Pause className="h-4 w-4" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  {elapsedSeconds > 0 ? "Resume" : "Begin Quietly"}
                </>
              )}
            </QuietButton>
            <QuietButton variant="secondary" size="md" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" />
              Reset
            </QuietButton>
            <QuietButton
              variant="ghost"
              size="md"
              onClick={handleCompleteAndSave}
            >
              <CheckCircle2 className="h-4 w-4 text-[var(--accent-primary)]" />
              Finish &amp; Log
            </QuietButton>
          </div>

          {savedNotice ? (
            <p className="mt-4 rounded-xl bg-[var(--accent-soft)] px-4 py-2 text-xs text-[var(--accent-primary)]">
              {savedNotice}
            </p>
          ) : null}
        </SanctuaryCard>

        {/* Session Context & Recent Sessions */}
        <div className="space-y-6 lg:col-span-5">
          <SanctuaryCard>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Link Intention (Optional)
            </h2>
            <div className="mt-3 space-y-3">
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">
                  Focus on Task
                </label>
                <select
                  value={linkedTaskId}
                  onChange={(e) => setLinkedTaskId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
                >
                  <option value="">None — free quiet session</option>
                  {openTasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)]">
                  Credit to Learning Journey
                </label>
                <select
                  value={linkedJourneyId}
                  onChange={(e) => setLinkedJourneyId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
                >
                  <option value="">None</option>
                  {activeJourneys.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)]">
                  Session Note
                </label>
                <input
                  type="text"
                  value={sessionNote}
                  onChange={(e) => setSessionNote(e.target.value)}
                  placeholder="What are you gently exploring?"
                  className="mt-1 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
                />
              </div>
            </div>
          </SanctuaryCard>

          <SanctuaryCard>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Recent Quiet Sessions
            </h2>
            <div className="mt-3 space-y-2">
              {snapshot.focusSessions.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  No logged sessions yet. Even 10 quiet minutes counts.
                </p>
              ) : (
                snapshot.focusSessions.slice(0, 5).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-soft)] px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-[var(--text-primary)]">
                        {s.note || MODE_CONFIG[s.mode].label}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {s.completedAt.slice(0, 10)}
                      </p>
                    </div>
                    <span className="font-mono-quiet text-[var(--accent-primary)]">
                      {s.durationMinutes}m
                    </span>
                  </div>
                ))
              )}
            </div>
          </SanctuaryCard>
        </div>
      </div>
    </div>
  );
}
