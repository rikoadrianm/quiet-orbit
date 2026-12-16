"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { createEmptySnapshot, getTodayIsoDate, validateAndMigrateSnapshot } from "@/domain/schema";
import { canPinToTop3 } from "@/domain/task-rules";
import type { FocusSession, LearningJourney, LearningLogEntry, TaskItem, UserPreferences, WorkspaceSnapshot } from "@/domain/types";

type TaskInput = Pick<TaskItem, "title" | "energy"> & Partial<Pick<TaskItem, "duration" | "tag" | "targetDate">>;
type TaskEdits = Partial<Pick<TaskItem, "title" | "notes" | "energy" | "duration" | "tag" | "targetDate" | "subtasks">>;
type JourneyInput = Pick<LearningJourney, "title" | "category" | "motivation" | "status"> & { initialMilestones: string[] };
type JourneyEdits = Partial<Pick<LearningJourney, "status" | "milestones">>;
type LogInput = Pick<LearningLogEntry, "minutes" | "note">;

const SanctuaryContext = createContext<ReturnType<typeof useWorkspace> | null>(null);
const subscribeToHydration = () => () => {};

function makeTask(input: TaskInput, id: string, timestamp: string): TaskItem {
  return {
    id, title: input.title.trim(), notes: "", energy: input.energy,
    duration: input.duration ?? "30m", tag: input.tag ?? "General",
    targetDate: input.targetDate ?? null, status: "open", isTodayTop3: false,
    subtasks: [], createdAt: timestamp, updatedAt: timestamp, completedAt: null,
  };
}

function useWorkspace() {
  const [snapshot, setSnapshot] = useState(() => createEmptySnapshot(new Date(0)));
  const hydrated = useSyncExternalStore(subscribeToHydration, () => true, () => false);

  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const theme = snapshot.preferences.theme;
    const applyTheme = () => document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && system.matches));
    applyTheme();
    system.addEventListener("change", applyTheme);
    return () => system.removeEventListener("change", applyTheme);
  }, [snapshot.preferences.theme]);

  function update(change: (current: WorkspaceSnapshot, timestamp: string) => WorkspaceSnapshot) {
    const timestamp = new Date().toISOString();
    setSnapshot((current) => {
      const next = change(current, timestamp);
      return next === current ? current : { ...next, updatedAt: timestamp };
    });
  }

  function editTask(id: string, change: (task: TaskItem, timestamp: string) => TaskItem) {
    update((current, timestamp) => ({
      ...current,
      tasks: current.tasks.map((task) => task.id === id ? { ...change(task, timestamp), updatedAt: timestamp } : task),
    }));
  }

  function editJourney(id: string, change: (journey: LearningJourney) => LearningJourney) {
    update((current, timestamp) => ({
      ...current,
      journeys: current.journeys.map((journey) => journey.id === id ? { ...change(journey), updatedAt: timestamp } : journey),
    }));
  }

  return {
    snapshot,
    hydrated,
    updatePreferences(edits: Partial<UserPreferences>) {
      update((current) => ({ ...current, preferences: { ...current.preferences, ...edits } }));
    },
    addTask(input: TaskInput) {
      const id = crypto.randomUUID();
      update((current, timestamp) => ({ ...current, tasks: [makeTask(input, id, timestamp), ...current.tasks] }));
    },
    updateTask(id: string, edits: TaskEdits) {
      editTask(id, (task) => ({ ...task, ...edits }));
    },
    toggleTaskComplete(id: string) {
      editTask(id, (task, timestamp) => task.status === "open"
        ? { ...task, status: "completed", completedAt: timestamp }
        : { ...task, status: "open", completedAt: null });
    },
    toggleTaskTop3(id: string) {
      if (!canPinToTop3(snapshot.tasks, id, snapshot.preferences.dailyFocusCap)) return false;
      update((current, timestamp) => {
        if (!canPinToTop3(current.tasks, id, current.preferences.dailyFocusCap)) return current;
        return { ...current, tasks: current.tasks.map((task) => task.id === id
          ? { ...task, isTodayTop3: !task.isTodayTop3, updatedAt: timestamp } : task) };
      });
      return true;
    },
    addJourney({ initialMilestones, ...input }: JourneyInput) {
      const timestamp = new Date().toISOString();
      const journey: LearningJourney = {
        ...input, title: input.title.trim(), id: crypto.randomUUID(), createdAt: timestamp, updatedAt: timestamp,
        milestones: initialMilestones.map((title, order) => ({ id: crypto.randomUUID(), title, order, completed: false })),
        logs: [], resources: [],
      };
      update((current) => ({ ...current, journeys: [journey, ...current.journeys] }));
      return journey;
    },
    updateJourney(id: string, edits: JourneyEdits) {
      editJourney(id, (journey) => ({ ...journey, ...edits }));
    },
    addLearningLog(id: string, input: LogInput) {
      const now = new Date();
      const log = { ...input, id: crypto.randomUUID(), date: getTodayIsoDate(now), createdAt: now.toISOString() };
      editJourney(id, (journey) => ({ ...journey, logs: [log, ...journey.logs] }));
    },
    recordFocusSession(input: Omit<FocusSession, "id" | "completedAt">) {
      const id = crypto.randomUUID();
      update((current, timestamp) => ({ ...current, focusSessions: [{ ...input, id, completedAt: timestamp }, ...current.focusSessions] }));
    },
    updateReflection(content: string) {
      const date = getTodayIsoDate();
      update((current, timestamp) => ({ ...current, dailyReflection: { date, content, updatedAt: timestamp } }));
    },
    exportWorkspaceJson: () => JSON.stringify(snapshot, null, 2),
    importWorkspaceJson(json: string) {
      const raw = JSON.parse(json);
      if (!raw || !Array.isArray(raw.tasks) || !Array.isArray(raw.journeys)) throw new Error("Not a workspace backup.");
      setSnapshot(validateAndMigrateSnapshot(raw));
    },
    resetToEmpty: () => setSnapshot(createEmptySnapshot()),
    resetToSeed() {
      const seed = createEmptySnapshot();
      seed.tasks = [makeTask({ title: "Make space for one small intention", energy: "low", targetDate: getTodayIsoDate() }, crypto.randomUUID(), seed.updatedAt)];
      setSnapshot(seed);
    },
  };
}

export function SanctuaryProvider({ children }: { children: ReactNode }) {
  const workspace = useWorkspace();
  return <SanctuaryContext.Provider value={workspace}>{children}</SanctuaryContext.Provider>;
}

export function useSanctuary() {
  const workspace = useContext(SanctuaryContext);
  if (!workspace) throw new Error("SanctuaryProvider is missing.");
  return workspace;
}
