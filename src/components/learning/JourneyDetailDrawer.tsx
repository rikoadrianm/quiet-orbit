"use client";

import type { FormEvent } from "react";
import type { JourneyStatus, LearningJourney } from "@/domain/types";
import { useSanctuary } from "@/state/sanctuary-context";
import { QuietButton } from "@/components/ui/primitives";
import { drawerField, WorkspaceDrawer } from "@/components/ui/WorkspaceDrawer";

const statuses: JourneyStatus[] = ["exploring", "active", "resting", "completed"];

export function JourneyDetailDrawer({ journey, onClose }: { journey: LearningJourney | null; onClose: () => void }) {
  const { updateJourney, addLearningLog } = useSanctuary();
  if (!journey) return null;
  const journeyId = journey.id;

  function logStudy(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const minutes = Number(data.get("minutes"));
    const note = String(data.get("note") ?? "").trim();
    if (!Number.isFinite(minutes) || minutes < 1 || !note) return;
    addLearningLog(journeyId, { minutes, note });
    form.reset();
  }

  return <WorkspaceDrawer key={journeyId} title={journey.title} onClose={onClose}>
    <div className="space-y-5">
      {journey.motivation && <p className="text-sm text-[var(--text-secondary)]">{journey.motivation}</p>}
      <label className="block space-y-1 text-sm">Journey status<select className={`${drawerField} capitalize`} value={journey.status} onChange={(event) => updateJourney(journeyId, { status: event.target.value as JourneyStatus })}>
        {statuses.map((status) => <option key={status}>{status}</option>)}
      </select></label>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-semibold">Milestones</legend>
        {journey.milestones.length === 0 && <p className="text-sm text-[var(--text-secondary)]">No milestones yet.</p>}
        {journey.milestones.map((milestone) => <label className="flex items-center gap-2 text-sm" key={milestone.id}>
          <input type="checkbox" checked={milestone.completed} onChange={(event) => updateJourney(journeyId, { milestones: journey.milestones.map((item) => item.id === milestone.id ? { ...item, completed: event.target.checked } : item) })} />{milestone.title}
        </label>)}
      </fieldset>
      <form onSubmit={logStudy} className="space-y-3 border-t border-[var(--border-soft)] pt-4">
        <h3 className="text-sm font-semibold">Log a learning session</h3>
        <label className="block space-y-1 text-sm">Minutes<input className={drawerField} name="minutes" type="number" min={1} defaultValue={20} required /></label>
        <label className="block space-y-1 text-sm">Notes<textarea className={drawerField} name="note" rows={3} required /></label>
        <QuietButton variant="primary" type="submit">Add to log</QuietButton>
      </form>
      {journey.logs.length > 0 && <ul aria-label="Learning log" className="space-y-3">{journey.logs.map((log) => <li key={log.id} className="rounded-xl bg-[var(--bg-subtle)] p-3 text-sm"><p className="text-xs text-[var(--text-secondary)]">{log.date} · {log.minutes} min</p><p className="mt-1 whitespace-pre-wrap">{log.note}</p></li>)}</ul>}
    </div>
  </WorkspaceDrawer>;
}
