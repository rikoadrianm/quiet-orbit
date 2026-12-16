"use client";

import type { FormEvent } from "react";
import type { EnergyLevel, TaskDuration, TaskItem } from "@/domain/types";
import { useSanctuary } from "@/state/sanctuary-context";
import { QuietButton } from "@/components/ui/primitives";
import { drawerField, WorkspaceDrawer } from "@/components/ui/WorkspaceDrawer";

export function TaskDrawer({ task, onClose }: { task: TaskItem | null; onClose: () => void }) {
  const { updateTask } = useSanctuary();
  if (!task) return null;
  const taskId = task.id;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") ?? "").trim();
    if (!title) return;
    updateTask(taskId, {
      title, notes: String(data.get("notes") ?? ""), tag: String(data.get("tag") ?? "").trim() || "General",
      energy: data.get("energy") as EnergyLevel, duration: data.get("duration") as TaskDuration,
      targetDate: String(data.get("targetDate") ?? "") || null,
    });
    onClose();
  }

  return <WorkspaceDrawer key={taskId} title="Task details" onClose={onClose}>
    <form onSubmit={save} className="space-y-4">
      <label className="block space-y-1 text-sm">Title<input className={drawerField} name="title" defaultValue={task.title} required /></label>
      <label className="block space-y-1 text-sm">Notes<textarea className={drawerField} name="notes" defaultValue={task.notes} rows={4} /></label>
      <label className="block space-y-1 text-sm">Energy<select className={drawerField} name="energy" defaultValue={task.energy}><option value="low">Low</option><option value="steady">Steady</option><option value="deep">Deep</option></select></label>
      <label className="block space-y-1 text-sm">Duration<select className={drawerField} name="duration" defaultValue={task.duration}><option>15m</option><option>30m</option><option>1h</option><option>2h+</option></select></label>
      <label className="block space-y-1 text-sm">Tag<input className={drawerField} name="tag" defaultValue={task.tag} /></label>
      <label className="block space-y-1 text-sm">Target date<input className={drawerField} type="date" name="targetDate" defaultValue={task.targetDate ?? ""} /></label>
      <QuietButton variant="primary" type="submit">Save task</QuietButton>
    </form>
    {task.subtasks.length > 0 && <fieldset className="mt-6 space-y-2 border-t border-[var(--border-soft)] pt-3">
      <legend className="text-sm font-semibold">Subtasks</legend>
      {task.subtasks.map((subtask) => <label className="flex items-center gap-2 text-sm" key={subtask.id}>
        <input type="checkbox" checked={subtask.completed} onChange={(event) => updateTask(taskId, { subtasks: task.subtasks.map((item) => item.id === subtask.id ? { ...item, completed: event.target.checked } : item) })} />{subtask.title}
      </label>)}
    </fieldset>}
  </WorkspaceDrawer>;
}
