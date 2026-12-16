import { EnergyLevel, TaskItem } from "./types";

const ENERGY_WEIGHT: Record<EnergyLevel, number> = {
  low: 1,
  steady: 2,
  deep: 3,
};

/**
 * Checks whether a task fits within the user's current cognitive energy budget.
 * On low-battery days, only low-energy tasks match; steady includes low+steady;
 * deep flow surfaces all open tasks.
 */
export function matchesEnergyBudget(
  taskEnergy: EnergyLevel,
  currentEnergy: EnergyLevel
): boolean {
  return ENERGY_WEIGHT[taskEnergy] <= ENERGY_WEIGHT[currentEnergy];
}

/**
 * Returns open tasks suitable for the user's current energy level,
 * prioritizing Top 3 pinned tasks first and then recently updated items.
 */
export function getGentleRecommendedTasks(
  tasks: TaskItem[],
  currentEnergy: EnergyLevel,
  limit = 5
): TaskItem[] {
  return tasks
    .filter((t) => t.status === "open" && matchesEnergyBudget(t.energy, currentEnergy))
    .sort((a, b) => {
      if (a.isTodayTop3 !== b.isTodayTop3) {
        return a.isTodayTop3 ? -1 : 1;
      }
      return ENERGY_WEIGHT[a.energy] - ENERGY_WEIGHT[b.energy];
    })
    .slice(0, limit);
}

/**
 * Returns tasks pinned to Today's Top 3 (open or completed today for calm closure).
 */
export function getTodayTop3Tasks(tasks: TaskItem[]): TaskItem[] {
  return tasks
    .filter((t) => t.isTodayTop3)
    .sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === "open" ? -1 : 1;
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    });
}

/**
 * Validates whether another open task can be pinned to Today's Top 3 without exceeding the gentle daily cap.
 */
export function canPinToTop3(
  tasks: TaskItem[],
  targetTaskId: string,
  dailyFocusCap: number
): boolean {
  const target = tasks.find((t) => t.id === targetTaskId);
  if (!target) return false;
  if (target.isTodayTop3) return true;

  const pinnedOpenCount = tasks.filter(
    (t) => t.isTodayTop3 && t.status === "open"
  ).length;
  return pinnedOpenCount < Math.max(1, dailyFocusCap);
}

/**
 * Checks if a task's target date is in the past (before YYYY-MM-DD today) without harsh labeling.
 */
export function isSoftlyPastTarget(
  task: TaskItem,
  todayIsoDate: string
): boolean {
  if (task.status === "completed" || !task.targetDate) return false;
  return task.targetDate < todayIsoDate;
}

/**
 * Collects unique non-empty tags sorted alphabetically.
 */
export function extractUniqueTags(tasks: TaskItem[]): string[] {
  const set = new Set<string>();
  for (const task of tasks) {
    const clean = task.tag.trim();
    if (clean) set.add(clean);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}
