import {
  EnergyLevel,
  FocusMode,
  FocusSession,
  JourneyStatus,
  LearningJourney,
  ResourceKind,
  TaskDuration,
  TaskItem,
  TaskStatus,
  ThemePreference,
  WorkspaceSnapshot,
} from "./types";

const ENERGY_VALUES = new Set<EnergyLevel>(["low", "steady", "deep"]);
const DURATION_VALUES = new Set<TaskDuration>(["15m", "30m", "1h", "2h+"]);
const TASK_STATUS_VALUES = new Set<TaskStatus>(["open", "completed"]);
const JOURNEY_STATUS_VALUES = new Set<JourneyStatus>([
  "exploring",
  "active",
  "resting",
  "completed",
]);
const RESOURCE_KIND_VALUES = new Set<ResourceKind>([
  "article",
  "book",
  "course",
  "video",
  "other",
]);
const FOCUS_MODE_VALUES = new Set<FocusMode>([
  "pomodoro_25",
  "deep_45",
  "open_flow",
]);
const THEME_VALUES = new Set<ThemePreference>(["light", "dark", "system"]);

export function getTodayIsoDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createEmptySnapshot(now = new Date()): WorkspaceSnapshot {
  const iso = now.toISOString();
  const today = getTodayIsoDate(now);
  return {
    schemaVersion: 1,
    updatedAt: iso,
    preferences: {
      displayName: "Traveler",
      theme: "light",
      dailyFocusCap: 3,
      currentEnergy: "steady",
      soundEnabled: false,
    },
    tasks: [],
    journeys: [],
    focusSessions: [],
    dailyReflection: {
      date: today,
      content: "",
      updatedAt: iso,
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asPositiveNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : fallback;
}

function normalizeTask(raw: unknown, nowIso: string): TaskItem | null {
  if (!isRecord(raw)) return null;
  const title = asString(raw.title).trim();
  const id = asString(raw.id).trim();
  if (!id || !title) return null;

  const energy = ENERGY_VALUES.has(raw.energy as EnergyLevel)
    ? (raw.energy as EnergyLevel)
    : "steady";
  const duration = DURATION_VALUES.has(raw.duration as TaskDuration)
    ? (raw.duration as TaskDuration)
    : "30m";
  const status = TASK_STATUS_VALUES.has(raw.status as TaskStatus)
    ? (raw.status as TaskStatus)
    : "open";

  const subtasksRaw = Array.isArray(raw.subtasks) ? raw.subtasks : [];
  const subtasks = subtasksRaw
    .map((item) => {
      if (!isRecord(item)) return null;
      const subId = asString(item.id).trim();
      const subTitle = asString(item.title).trim();
      if (!subId || !subTitle) return null;
      return {
        id: subId,
        title: subTitle,
        completed: asBoolean(item.completed, false),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return {
    id,
    title,
    notes: asString(raw.notes),
    status,
    energy,
    duration,
    tag: asString(raw.tag, "General"),
    targetDate: typeof raw.targetDate === "string" && raw.targetDate ? raw.targetDate : null,
    isTodayTop3: asBoolean(raw.isTodayTop3, false),
    subtasks,
    createdAt: asString(raw.createdAt, nowIso),
    completedAt: typeof raw.completedAt === "string" ? raw.completedAt : null,
    updatedAt: asString(raw.updatedAt, nowIso),
  };
}

function normalizeJourney(raw: unknown, nowIso: string, today: string): LearningJourney | null {
  if (!isRecord(raw)) return null;
  const id = asString(raw.id).trim();
  const title = asString(raw.title).trim();
  if (!id || !title) return null;

  const status = JOURNEY_STATUS_VALUES.has(raw.status as JourneyStatus)
    ? (raw.status as JourneyStatus)
    : "active";

  const milestonesRaw = Array.isArray(raw.milestones) ? raw.milestones : [];
  const milestones = milestonesRaw
    .map((m, index) => {
      if (!isRecord(m)) return null;
      const mId = asString(m.id).trim();
      const mTitle = asString(m.title).trim();
      if (!mId || !mTitle) return null;
      return {
        id: mId,
        title: mTitle,
        completed: asBoolean(m.completed, false),
        order: typeof m.order === "number" ? m.order : index,
      };
    })
    .filter((m): m is NonNullable<typeof m> => m !== null)
    .sort((a, b) => a.order - b.order);

  const logsRaw = Array.isArray(raw.logs) ? raw.logs : [];
  const logs = logsRaw
    .map((l) => {
      if (!isRecord(l)) return null;
      const lId = asString(l.id).trim();
      const note = asString(l.note).trim();
      if (!lId || !note) return null;
      return {
        id: lId,
        date: asString(l.date, today),
        minutes: asPositiveNumber(l.minutes, 15),
        note,
        takeaway: typeof l.takeaway === "string" ? l.takeaway : undefined,
        createdAt: asString(l.createdAt, nowIso),
      };
    })
    .filter((l): l is NonNullable<typeof l> => l !== null);

  const resourcesRaw = Array.isArray(raw.resources) ? raw.resources : [];
  const resources = resourcesRaw
    .map((r) => {
      if (!isRecord(r)) return null;
      const rId = asString(r.id).trim();
      const rTitle = asString(r.title).trim();
      if (!rId || !rTitle) return null;
      const kind = RESOURCE_KIND_VALUES.has(r.kind as ResourceKind)
        ? (r.kind as ResourceKind)
        : "article";
      return {
        id: rId,
        title: rTitle,
        url: typeof r.url === "string" && r.url.trim() ? r.url.trim() : undefined,
        kind,
      };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  return {
    id,
    title,
    category: asString(raw.category, "Self-Directed"),
    motivation: asString(raw.motivation),
    status,
    milestones,
    logs,
    resources,
    createdAt: asString(raw.createdAt, nowIso),
    updatedAt: asString(raw.updatedAt, nowIso),
  };
}

function normalizeFocusSession(raw: unknown, nowIso: string): FocusSession | null {
  if (!isRecord(raw)) return null;
  const id = asString(raw.id).trim();
  if (!id) return null;
  const mode = FOCUS_MODE_VALUES.has(raw.mode as FocusMode)
    ? (raw.mode as FocusMode)
    : "pomodoro_25";

  return {
    id,
    mode,
    durationMinutes: Math.max(1, asPositiveNumber(raw.durationMinutes, 25)),
    linkedTaskId: typeof raw.linkedTaskId === "string" ? raw.linkedTaskId : null,
    linkedJourneyId: typeof raw.linkedJourneyId === "string" ? raw.linkedJourneyId : null,
    note: asString(raw.note),
    completedAt: asString(raw.completedAt, nowIso),
  };
}

/**
 * Safely validates and migrates an untrusted JSON payload into a valid v1 WorkspaceSnapshot.
 * Throws an Error only if the root payload is not a JSON object.
 */
export function validateAndMigrateSnapshot(
  raw: unknown,
  now = new Date()
): WorkspaceSnapshot {
  if (!isRecord(raw)) {
    throw new Error("Invalid workspace snapshot: expected a JSON object.");
  }

  const base = createEmptySnapshot(now);
  const nowIso = now.toISOString();
  const today = getTodayIsoDate(now);

  const rawPrefs = isRecord(raw.preferences) ? raw.preferences : {};
  const theme = THEME_VALUES.has(rawPrefs.theme as ThemePreference)
    ? (rawPrefs.theme as ThemePreference)
    : base.preferences.theme;
  const currentEnergy = ENERGY_VALUES.has(rawPrefs.currentEnergy as EnergyLevel)
    ? (rawPrefs.currentEnergy as EnergyLevel)
    : base.preferences.currentEnergy;
  const rawCap = asPositiveNumber(rawPrefs.dailyFocusCap, base.preferences.dailyFocusCap);

  const tasks = Array.isArray(raw.tasks)
    ? raw.tasks
        .map((t) => normalizeTask(t, nowIso))
        .filter((t): t is TaskItem => t !== null)
    : [];

  const journeys = Array.isArray(raw.journeys)
    ? raw.journeys
        .map((j) => normalizeJourney(j, nowIso, today))
        .filter((j): j is LearningJourney => j !== null)
    : [];

  const focusSessions = Array.isArray(raw.focusSessions)
    ? raw.focusSessions
        .map((s) => normalizeFocusSession(s, nowIso))
        .filter((s): s is FocusSession => s !== null)
    : [];

  const rawReflection = isRecord(raw.dailyReflection) ? raw.dailyReflection : {};

  return {
    schemaVersion: 1,
    updatedAt: asString(raw.updatedAt, nowIso),
    preferences: {
      displayName: asString(rawPrefs.displayName, base.preferences.displayName) || "Traveler",
      theme,
      dailyFocusCap: Math.min(5, Math.max(1, rawCap)),
      currentEnergy,
      soundEnabled: asBoolean(rawPrefs.soundEnabled, false),
    },
    tasks,
    journeys,
    focusSessions,
    dailyReflection: {
      date: asString(rawReflection.date, today),
      content: asString(rawReflection.content),
      updatedAt: asString(rawReflection.updatedAt, nowIso),
    },
  };
}
