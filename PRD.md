# Product Requirements Document (PRD): QuietOrbit

**Version:** 1.0.0  
**Status:** Active Development (Phase 1 — MVP)  
**Product Type:** Personal Operating Sanctuary (Tasks, Learning Journeys, Gentle Focus)  
**Interface Language:** English  

---

## 1. Executive Summary & Vision

**QuietOrbit** is a calm, introvert-friendly personal dashboard designed to help thoughtful individuals organize their daily tasks and track lifelong learning journeys without sensory overload, social comparison, or productivity guilt.

Most productivity apps are engineered around urgency: red overdue badges, noisy notifications, streak-loss anxiety, and dense kanban boards. **QuietOrbit** takes the opposite stance: **a quiet, intentional workspace** that adapts to your current energy level and honors steady, self-paced growth.

---

## 2. Target Persona & Design Philosophy

### Primary Persona
- **Reflective Solo Builder / Lifelong Learner:** Values deep work, autonomy, clarity, and privacy. Easily drained by cluttered UIs, harsh high-contrast colors, and artificial urgency.

### Introvert-Friendly UX Principles
1. **Energy-Aware Planning:** Tasks are tagged by cognitive energy (`low`, `steady`, `deep`) so on low-battery days, the dashboard surfaces gentle wins rather than overwhelming walls of work.
2. **Intentional Daily Cap (Top 3):** Encourages selecting up to 3 core priorities for today, reducing decision fatigue.
3. **Zero-Guilt Progress:** No streak counters that punish taking a break. Learning tracks include a `"Resting"` state so pausing a topic feels deliberate and healthy.
4. **Low Sensory Friction:** Warm cream & sage light palette and soft charcoal & moss dark palette; generous whitespace; muted borders instead of heavy shadows; zero unrequested popups or sounds.
5. **Local-First Privacy:** All personal tasks, notes, and learning reflections live on the user's device first, with transparent JSON export/import and an abstraction layer ready for future cloud sync.

---

## 3. MVP Scope (Phase 1)

### Navigation & Information Architecture
1. **Today's Sanctuary (`/`)**
   - Calm time-of-day greeting + subtle date display
   - **Energy Check-in** (`Low Battery`, `Steady`, `Deep Flow`) that filters recommended tasks
   - **Today's Top 3** intentional priority slots
   - **Active Learning Pulse** showing active learning journeys with quick "+ Log Step" action
   - **Quiet Note / Daily Reflection** scratchpad
2. **Tasks & Intentions (`/tasks`)**
   - Views: *Today*, *All Open*, *Completed Archive*
   - Task fields: title, notes, energy level (`low` | `steady` | `deep`), estimated duration (`15m` | `30m` | `1h` | `2h+`), tag/category, optional target date, optional `isTodayTop3` pin, subtasks checklist
   - Calm filtering by energy level, tag, and keyword search
   - Slide-over detail drawer for distraction-free editing
3. **Learning Journeys (`/learning`)**
   - Create and manage any learning topic (technical, creative, language, life skill)
   - Statuses: `Exploring`, `Active`, `Resting`, `Completed`
   - Intrinsic motivation note (*"Why this matters to me"*)
   - Ordered **Milestones** checklist with automatic percentage progress
   - **Learning Log & Reflections** (dated entries with minutes spent and key takeaways)
   - Curated **Resources** list (URLs / book titles / references)
4. **Focus Room (`/focus`)**
   - Distraction-free focus timer (`25m Pomodoro`, `45m Deep Work`, `Open Flow` count-up)
   - Optional binding to a Task or Learning Journey
   - Automatically logs completed minutes into the linked Learning Journey
   - Minimal SVG breathing ring & optional gentle Web Audio chime
5. **Settings & Vault (`/settings`)**
   - Theme preference (`Light - Warm Paper`, `Dark - Charcoal Moss`, `System`)
   - Profile customization (display name, gentle daily task cap)
   - **Data Vault:** Export full workspace to JSON, Import/Restore from JSON, Reset to Sample Data or Empty State
6. **Command Palette (`Ctrl+K` / `Cmd+K`)**
   - Keyboard-first quick navigation, quick task creation, and theme toggling.

---

## 4. Future Roadmap (Extensibility)

- **Phase 2 — Cloud Sync & Auth:** Swap the local repository adapter for a Postgres-backed API (`Netlify DB` + Drizzle ORM + `@netlify/identity` or Passkey Auth) without rewriting UI or domain logic.
- **Phase 3 — Personal Knowledge & Weekly Review:** Auto-generated quiet Sunday review summarizing completed tasks, learning minutes, and reflections.
- **Phase 4 — Custom Modules:** Modular widget registry allowing future modules (Reading List, Mood/Energy Trends, Habit Compass) to plug into the sidebar and repository layer cleanly.
