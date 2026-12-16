# System Architecture: QuietOrbit

## 1. Architectural Goals
1. **Clean Separation of Concerns:** Isolate domain types, business logic, persistence adapters, and React UI components so the codebase scales like a production company project.
2. **Backend-Ready Repository Pattern:** Phase 1 persists locally (`localStorage` with schema versioning & validation), while every domain operation goes through typed repository interfaces. Upgrading to PostgreSQL / Netlify DB in Phase 2 requires adding an API repository adapter without touching UI components.
3. **Type Safety & Predictability:** Strict TypeScript (`strict: true`), runtime schema validation on import/hydration, and deterministic pure domain functions covered by unit tests.

---

## 2. Tech Stack Selection

| Layer | Technology | Rationale |
|---|---|---|
| Framework | **Next.js (App Router)** | Industry-standard React framework, clean file-based routing, zero-config SSR/static optimization on Netlify, seamless transition to API Routes / Server Actions in Phase 2. |
| Language | **TypeScript (Strict)** | Prevents state bugs across tasks, learning milestones, and storage migrations. |
| Styling | **Tailwind CSS + CSS Variables** | Rapid, consistent token-based theming (Warm Paper Light & Charcoal Moss Dark). |
| Icons | **Lucide React** | Crisp, lightweight, consistent stroke iconography. |
| Testing | **Vitest + Testing Library** | Fast unit & integration testing for domain rules, storage migrations, and hooks. |
| Deployment | **Netlify (`@netlify/plugin-nextjs`)** | Atomic deploys, edge CDN, and native Next.js App Router runtime support. |

---

## 3. Folder Structure

```text
quiet-orbit/
├── docs/
│   ├── PRD.md                 # Product requirements & roadmap
│   ├── ARCHITECTURE.md        # Technical architecture & ADRs
│   └── DESIGN_SYSTEM.md       # Color tokens, typography, motion rules
├── src/
│   ├── app/                   # Next.js App Router pages & global layout
│   │   ├── layout.tsx         # Root layout, fonts, theme & store providers
│   │   ├── page.tsx           # Today's Sanctuary (/)
│   │   ├── tasks/page.tsx     # Tasks & Intentions (/tasks)
│   │   ├── learning/page.tsx  # Learning Journeys (/learning)
│   │   ├── focus/page.tsx     # Focus Room (/focus)
│   │   └── settings/page.tsx  # Settings & Data Vault (/settings)
│   ├── domain/                # Pure types, validators & business rules (framework-agnostic)
│   │   ├── types.ts           # Task, LearningJourney, Milestone, FocusSession, Preferences
│   │   ├── task-rules.ts      # Energy matching, Top-3 cap helpers, gentle sorting
│   │   ├── learning-rules.ts  # Milestone progress %, total study time, status helpers
│   │   └── schema.ts          # Workspace snapshot validation & schema migration
│   ├── repositories/          # Persistence abstraction layer
│   │   ├── workspace-repo.ts  # Repository interface (IWorkspaceRepository)
│   │   └── local-repo.ts      # LocalStorage implementation + seed data
│   ├── state/                 # Client state provider & custom hooks
│   │   └── sanctuary-context.tsx
│   ├── components/            # Modular UI components
│   │   ├── layout/            # AppShell, Sidebar, MobileNav, CommandPalette
│   │   ├── dashboard/         # SanctuaryOverview, EnergyCheckIn, TopThreeCard
│   │   ├── tasks/             # TaskList, TaskDrawer, TaskQuickAdd
│   │   ├── learning/          # JourneyCard, JourneyDetailModal, MilestoneList, LogForm
│   │   ├── focus/             # FocusTimer, BreathingRing
│   │   └── ui/                # Reusable primitives (Button, Badge, Card, EmptyState)
│   └── __tests__/             # Unit tests for domain & repository layers
├── netlify.toml               # Netlify build & publish configuration
├── package.json
└── tsconfig.json
```

---

## 4. Data Model & Migration Strategy

### Workspace Snapshot (`v1`)
All local data is stored under a single versioned envelope (`quiet_orbit_workspace_v1`):
```ts
interface WorkspaceSnapshot {
  schemaVersion: 1;
  updatedAt: string; // ISO-8601
  preferences: UserPreferences;
  tasks: TaskItem[];
  journeys: LearningJourney[];
  focusSessions: FocusSession[];
  dailyNote: DailyReflection;
}
```

### Schema Migration
`migrateSnapshot(raw: unknown)` checks `schemaVersion`, safely normalizes missing optional fields, and ensures corrupted imports never crash the application.

---

## 5. Architecture Decision Records (ADRs)

- **ADR-001 (Local-First Storage in Phase 1):** Chosen to give users immediate zero-login privacy and offline reliability. Encapsulated behind `IWorkspaceRepository` so Phase 2 can introduce async API/DB storage cleanly.
- **ADR-002 (Next.js App Router without Backend Dependency Yet):** Keeps Phase 1 zero-cost and fast while preserving `/api/*` route capability for Phase 2 Postgres + Auth.
- **ADR-003 (CSS Custom Properties + Tailwind):** Semantic tokens (`--bg-canvas`, `--bg-surface`, `--accent-sage`, `--text-primary`) enable instant Light/Dark theme switching without flash or duplicated classes.
