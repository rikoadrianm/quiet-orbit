import { JourneyStatus, LearningJourney } from "./types";

export interface JourneyProgressSummary {
  totalMilestones: number;
  completedMilestones: number;
  percentComplete: number;
  totalMinutes: number;
  totalHoursLabel: string;
  sessionCount: number;
}

/**
 * Computes calm, deterministic progress metrics for a learning journey.
 * When milestones exist, completion is derived from milestones; otherwise
 * logs alone still reflect invested study time without zero-guilt framing.
 */
export function computeJourneyProgress(
  journey: LearningJourney
): JourneyProgressSummary {
  const totalMilestones = journey.milestones.length;
  const completedMilestones = journey.milestones.filter(
    (m) => m.completed
  ).length;

  let percentComplete = 0;
  if (journey.status === "completed") {
    percentComplete = 100;
  } else if (totalMilestones > 0) {
    percentComplete = Math.round((completedMilestones / totalMilestones) * 100);
  }

  const totalMinutes = journey.logs.reduce(
    (sum, entry) => sum + Math.max(0, entry.minutes),
    0
  );

  return {
    totalMilestones,
    completedMilestones,
    percentComplete,
    totalMinutes,
    totalHoursLabel: formatDurationMinutes(totalMinutes),
    sessionCount: journey.logs.length,
  };
}

/**
 * Formats minutes into a calm human-readable label (e.g., "45m" or "3h 20m").
 */
export function formatDurationMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  if (safe < 60) return `${safe}m`;
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

const STATUS_PRIORITY: Record<JourneyStatus, number> = {
  active: 0,
  exploring: 1,
  resting: 2,
  completed: 3,
};

/**
 * Orders journeys gently: active learning first, then exploring, resting, and completed.
 */
export function sortJourneysCalmly(
  journeys: LearningJourney[]
): LearningJourney[] {
  return [...journeys].sort((a, b) => {
    const statusDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
    if (statusDiff !== 0) return statusDiff;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

/**
 * Computes total learning minutes across all journeys within the last N days.
 */
export function getRecentLearningMinutes(
  journeys: LearningJourney[],
  todayIsoDate: string,
  days = 7
): number {
  const todayMs = Date.parse(`${todayIsoDate}T00:00:00Z`);
  if (Number.isNaN(todayMs)) return 0;
  const windowStartMs = todayMs - Math.max(0, days - 1) * 86_400_000;

  let total = 0;
  for (const journey of journeys) {
    for (const entry of journey.logs) {
      const entryMs = Date.parse(`${entry.date}T00:00:00Z`);
      if (!Number.isNaN(entryMs) && entryMs >= windowStartMs && entryMs <= todayMs) {
        total += Math.max(0, entry.minutes);
      }
    }
  }
  return total;
}
