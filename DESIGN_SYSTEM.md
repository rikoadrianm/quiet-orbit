# Design System: QuietOrbit (Warm Calm & Cozy)

## 1. Visual Philosophy
Designed specifically for introverted focus:
- **No pure `#FFFFFF` glare or pitch-black `#000000` harshness.**
- **Low-arousal color palette:** Soft paper creams, muted sage greens, warm stone borders, and deep charcoal-moss dark mode.
- **Generous breathing room:** Comfortable padding, max-width reading containers (`max-w-5xl`), and calm visual hierarchy.
- **Tactile & quiet feedback:** Subtle `1px` borders, soft hover transitions (`150ms–200ms`), zero aggressive bouncing or red alert badges.

---

## 2. Color Tokens

### Light Mode — *Warm Paper & Sage*
| Token | Hex | Usage |
|---|---|---|
| `--bg-canvas` | `#F7F5F0` | Main application background (warm rice paper) |
| `--bg-surface` | `#FCFBF8` | Elevated cards & drawers |
| `--bg-subtle` | `#EFECE4` | Sidebar, hover states, secondary pills |
| `--border-soft` | `#E3DFD5` | Hairline card & divider borders |
| `--text-primary` | `#242926` | Deep forest charcoal (easy on eyes) |
| `--text-secondary` | `#5B635E` | Muted olive slate for metadata |
| `--text-muted` | `#868D88` | Placeholders & subtle hints |
| `--accent-primary` | `#4F7762` | Calm Sage Green (primary actions, progress) |
| `--accent-soft` | `#E4EDE7` | Soft sage wash for active nav & chips |
| `--accent-warm` | `#B87A56` | Muted terracotta/amber for gentle focus accents |

### Dark Mode — *Charcoal & Moss*
| Token | Hex | Usage |
|---|---|---|
| `--bg-canvas` | `#161917` | Deep moss-charcoal background |
| `--bg-surface` | `#1E221F` | Card surface |
| `--bg-subtle` | `#262B27` | Sidebar & interactive chips |
| `--border-soft` | `#2F3631` | Subtle hairline border |
| `--text-primary` | `#E6E8E3` | Warm off-white (never glaring) |
| `--text-secondary` | `#A0A8A1` | Calm muted sage-gray |
| `--text-muted` | `#6F7771` | Subtle hints |
| `--accent-primary` | `#7DA68F` | Soft luminous sage |
| `--accent-soft` | `#24342B` | Deep forest wash |
| `--accent-warm` | `#C99270` | Warm sand-terracotta |

---

## 3. Typography
- **Primary UI Sans:** `Plus Jakarta Sans` — friendly, open apertures, calm modern geometry.
- **Editorial / Reflection Accent:** `Newsreader` (serif, used sparingly for daily greetings & reflection prompts to create a journal-like sanctuary feel).
- **Monospace:** `JetBrains Mono` — used for durations (`25:00`), percentages, and keyboard shortcut badges (`⌘K`).

---

## 4. Energy Level Semantic Chips
- **Low Battery (`low`):** Soft sky/mist tone — gentle 10–15 min low-friction tasks.
- **Steady (`steady`):** Calm sage tone — normal daily flow tasks.
- **Deep Flow (`deep`):** Muted lavender/indigo-slate tone — uninterrupted deep thinking tasks.

---

## 5. Accessibility & Motion
- Full keyboard navigation (`Tab`, `Esc` to close drawers, `Ctrl/Cmd + K` for Command Palette).
- Respects `prefers-reduced-motion: reduce`.
- WCAG AA contrast maintained between `--text-primary` and `--bg-surface` in both modes.
