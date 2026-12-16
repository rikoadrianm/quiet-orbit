"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  CheckSquare,
  Circle,
  Plus,
  Search,
  Star,
} from "lucide-react";
import { getTodayIsoDate } from "@/domain/schema";
import {
  extractUniqueTags,
  isSoftlyPastTarget,
} from "@/domain/task-rules";
import { EnergyLevel, TaskDuration } from "@/domain/types";
import { TaskDrawer } from "@/components/tasks/TaskDrawer";
import {
  EmptyState,
  EnergyBadge,
  QuietButton,
  SanctuaryCard,
} from "@/components/ui/primitives";
import { useSanctuary } from "@/state/sanctuary-context";

type TaskViewFilter = "open" | "today" | "completed";

export default function TasksPage() {
  const {
    snapshot,
    addTask,
    toggleTaskComplete,
    toggleTaskTop3,
  } = useSanctuary();

  const [view, setView] = useState<TaskViewFilter>("open");
  const [energyFilter, setEnergyFilter] = useState<EnergyLevel | "all">("all");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [capNotice, setCapNotice] = useState<string | null>(null);

  // Quick Add state
  const [title, setTitle] = useState("");
  const [energy, setEnergy] = useState<EnergyLevel>("steady");
  const [duration, setDuration] = useState<TaskDuration>("30m");
  const [tag, setTag] = useState("General");

  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const tags = useMemo(
    () => extractUniqueTags(snapshot.tasks),
    [snapshot.tasks]
  );

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snapshot.tasks.filter((task) => {
      if (view === "open" && task.status !== "open") return false;
      if (view === "completed" && task.status !== "completed") return false;
      if (
        view === "today" &&
        !task.isTodayTop3 &&
        task.targetDate !== todayIso
      ) {
        return false;
      }
      if (energyFilter !== "all" && task.energy !== energyFilter) return false;
      if (tagFilter !== "all" && task.tag !== tagFilter) return false;
      if (
        q &&
        !task.title.toLowerCase().includes(q) &&
        !task.notes.toLowerCase().includes(q) &&
        !task.tag.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [snapshot.tasks, view, energyFilter, tagFilter, searchQuery, todayIso]);

  const selectedTask = useMemo(
    () => snapshot.tasks.find((t) => t.id === selectedTaskId) ?? null,
    [snapshot.tasks, selectedTaskId]
  );

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    addTask({
      title: clean,
      energy,
      duration,
      tag: tag.trim() || "General",
      targetDate: view === "today" ? todayIso : null,
    });
    setTitle("");
  };

  const handleToggleTop3 = (taskId: string) => {
    const ok = toggleTaskTop3(taskId);
    if (!ok) {
      setCapNotice(
        `Your daily focus cap is set to ${snapshot.preferences.dailyFocusCap}. Unpin one Top priority first, or adjust the cap in Settings.`
      );
      setTimeout(() => setCapNotice(null), 4000);
    } else {
      setCapNotice(null);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif-editorial text-3xl font-normal tracking-tight text-[var(--text-primary)]">
          Tasks &amp; Intentions
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Organize work by the energy it requires, without harsh overdue alarms.
        </p>
      </header>

      {/* Calm Task Creator */}
      <SanctuaryCard>
        <form onSubmit={handleCreateTask} className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What would you like to make space for?"
              className="flex-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            <QuietButton type="submit" variant="primary" size="md">
              <Plus className="h-4 w-4" />
              Add Intention
            </QuietButton>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              Energy:
              <select
                value={energy}
                onChange={(e) => setEnergy(e.target.value as EnergyLevel)}
                className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-primary)] focus:outline-none"
              >
                <option value="low">Low Battery</option>
                <option value="steady">Steady</option>
                <option value="deep">Deep Flow</option>
              </select>
            </label>
            <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              Time:
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value as TaskDuration)}
                className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-primary)] focus:outline-none"
              >
                <option value="15m">15m</option>
                <option value="30m">30m</option>
                <option value="1h">1h</option>
                <option value="2h+">2h+</option>
              </select>
            </label>
            <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              Tag:
              <input
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className="w-28 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-primary)] focus:outline-none"
              />
            </label>
          </div>
        </form>
      </SanctuaryCard>

      {capNotice ? (
        <div className="rounded-xl border border-[var(--accent-warm)]/40 bg-[var(--accent-warm-soft)] px-4 py-2.5 text-xs text-[var(--accent-warm)]">
          {capNotice}
        </div>
      ) : null}

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "open", label: "Open" },
              { id: "today", label: "Today" },
              { id: "completed", label: "Completed" },
            ] as { id: TaskViewFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setView(tab.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                view === tab.id
                  ? "bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="w-44 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] py-1.5 pr-3 pl-8 text-xs focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
          <select
            value={energyFilter}
            onChange={(e) =>
              setEnergyFilter(e.target.value as EnergyLevel | "all")
            }
            aria-label="Filter by energy"
            className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-secondary)] focus:outline-none"
          >
            <option value="all">All Energy</option>
            <option value="low">Low Battery</option>
            <option value="steady">Steady</option>
            <option value="deep">Deep Flow</option>
          </select>
          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            aria-label="Filter by tag"
            className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-secondary)] focus:outline-none"
          >
            <option value="all">All Tags</option>
            {tags.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-5 w-5" />}
          title="Nothing crowded here"
          description="Try switching filters or add a small intention above when you are ready."
        />
      ) : (
        <div className="space-y-2.5">
          {filteredTasks.map((task) => {
            const pastSoftly = isSoftlyPastTarget(task, todayIso);
            const doneSubtasks = task.subtasks.filter((s) => s.completed).length;

            return (
              <div
                key={task.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3.5 transition-colors hover:border-[var(--accent-primary)]/40"
              >
                <div className="flex flex-1 items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleTaskComplete(task.id)}
                    aria-label={
                      task.status === "completed"
                        ? "Mark as open"
                        : "Mark as completed"
                    }
                    className="mt-0.5 shrink-0 cursor-pointer"
                  >
                    {task.status === "completed" ? (
                      <CheckCircle2 className="h-5 w-5 text-[var(--accent-primary)]" />
                    ) : (
                      <Circle className="h-5 w-5 text-[var(--text-muted)] hover:text-[var(--accent-primary)]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedTaskId(task.id)}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <p
                      className={`text-sm ${
                        task.status === "completed"
                          ? "text-[var(--text-muted)] line-through"
                          : "font-medium text-[var(--text-primary)]"
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <EnergyBadge energy={task.energy} />
                      <span className="font-mono-quiet text-xs text-[var(--text-muted)]">
                        {task.duration}
                      </span>
                      <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
                        {task.tag}
                      </span>
                      {task.subtasks.length > 0 ? (
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {doneSubtasks}/{task.subtasks.length} steps
                        </span>
                      ) : null}
                      {pastSoftly ? (
                        <span className="text-[11px] text-[var(--accent-warm)]">
                          Still relevant? ({task.targetDate})
                        </span>
                      ) : task.targetDate ? (
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {task.targetDate}
                        </span>
                      ) : null}
                    </div>
                  </button>
                </div>

                {task.status === "open" ? (
                  <button
                    type="button"
                    onClick={() => handleToggleTop3(task.id)}
                    title={
                      task.isTodayTop3
                        ? "Remove from Today's Top Priorities"
                        : "Pin to Today's Top Priorities"
                    }
                    className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                      task.isTodayTop3
                        ? "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]"
                        : "text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    <Star
                      className="h-4 w-4"
                      fill={task.isTodayTop3 ? "currentColor" : "none"}
                    />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      <TaskDrawer
        task={selectedTask}
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  );
}
