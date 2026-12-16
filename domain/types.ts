export type EnergyLevel = "low" | "steady" | "deep";

export type TaskDuration = "15m" | "30m" | "1h" | "2h+";

export type TaskStatus = "open" | "completed";

export interface SubtaskItem {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  notes: string;
  status: TaskStatus;
  energy: EnergyLevel;
  duration: TaskDuration;
  tag: string;
  targetDate: string | null;
  isTodayTop3: boolean;
  subtasks: SubtaskItem[];
  createdAt: string;
  completedAt: string | null;
  updatedAt: string;
}

export type JourneyStatus = "exploring" | "active" | "resting" | "completed";

export interface JourneyMilestone {
  id: string;
  title: string;
  completed: boolean;
  order: number;
}

export interface LearningLogEntry {
  id: string;
  date: string;
  minutes: number;
  note: string;
  takeaway?: string;
  createdAt: string;
}

export type ResourceKind = "article" | "book" | "course" | "video" | "other";

export interface LearningResource {
  id: string;
  title: string;
  url?: string;
  kind: ResourceKind;
}

export interface LearningJourney {
  id: string;
  title: string;
  category: string;
  motivation: string;
  status: JourneyStatus;
  milestones: JourneyMilestone[];
  logs: LearningLogEntry[];
  resources: LearningResource[];
  createdAt: string;
  updatedAt: string;
}

export type FocusMode = "pomodoro_25" | "deep_45" | "open_flow";

export interface FocusSession {
  id: string;
  mode: FocusMode;
  durationMinutes: number;
  linkedTaskId: string | null;
  linkedJourneyId: string | null;
  note: string;
  completedAt: string;
}

export type ThemePreference = "light" | "dark" | "system";

export interface UserPreferences {
  displayName: string;
  theme: ThemePreference;
  dailyFocusCap: number;
  currentEnergy: EnergyLevel;
  soundEnabled: boolean;
}

export interface DailyReflection {
  date: string;
  content: string;
  updatedAt: string;
}

export interface WorkspaceSnapshot {
  schemaVersion: 1;
  updatedAt: string;
  preferences: UserPreferences;
  tasks: TaskItem[];
  journeys: LearningJourney[];
  focusSessions: FocusSession[];
  dailyReflection: DailyReflection;
}
