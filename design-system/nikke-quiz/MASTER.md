# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** NIKKE Quiz — 「勝利の女神：NIKKE」キャラクターいえるかな？
**Generated:** 2026-12-03 (ui-ux-pro-max base + NIKKE Commander Tactical Archive reconciliation)
**Category:** Gaming / Trivia & Character Recall Quiz

---

## Global Rules

### Color Palette (NIKKE Commander Tactical Archive)

Light-first, high-contrast tactical slate surface paired with NIKKE signature tactical orange-amber accents and semantic emerald/crimson recall states. All text pairs meet WCAG 2.2 AA (`>= 4.5:1` normal text, `>= 3:1` UI controls & focus rings).

| Role | Hex | CSS Variable | Contrast Notes |
|---|---|---|---|
| Canvas Background | `#E9EFF5` | `--color-canvas` | Cool tactical slate ground |
| Elevated Surface / Card | `#FFFFFF` | `--color-surface` | `#0F172A` on `#FFFFFF` = `17.4:1` |
| Subtle Surface / Well | `#F1F5F9` | `--color-surface-muted` | HUD wells, input rests |
| Primary Ink | `#0F172A` | `--color-ink` | Headings, revealed names |
| Muted Ink | `#475569` | `--color-ink-muted` | Metadata, passive clues (`7.0:1` on `#FFFFFF`) |
| Tactical Border | `#CBD5E1` | `--color-border` | Crisp 1px card & HUD dividers |
| Strong Border | `#94A3B8` | `--color-border-strong` | Interactive borders (`>= 3:1` focus/input) |
| Primary Accent (NIKKE Tactical Amber-Orange) | `#C2410C` | `--color-accent` | `#FFFFFF` on `#C2410C` = `5.18:1` |
| Primary Accent Hover | `#9A3412` | `--color-accent-hover` | High-contrast hover state |
| Accent Highlight / Focus Ring | `#EA580C` | `--color-ring` | Focus outlines, active indicators |
| Tactical Info Cyan | `#0369A1` | `--color-info` | `#FFFFFF` on `#0369A1` = `5.9:1` |
| Info Surface | `#E0F2FE` | `--color-info-bg` | Active hint / info highlight |
| Solved Fill | `#DCFCE7` | `--color-solved-bg` | Revealed `.solved` card surface |
| Solved Ink / Border | `#15803D` | `--color-solved` | `#15803D` on `#DCFCE7` = `4.9:1` |
| Missed / Destructive Fill | `#FEE2E2` | `--color-missed-bg` | Give-up `.missed` card surface |
| Missed / Destructive Ink | `#991B1B` | `--color-missed` | `#991B1B` on `#FEE2E2` = `6.6:1` |
| Destructive Solid Button | `#B91C1C` | `--color-danger` | `#FFFFFF` on `#B91C1C` = `6.47:1` |

### Typography (Zero-CDN Local Stack)

Zero external Google Fonts CDN calls to guarantee zero network failures and instant first paint for Japanese + Latin text.

- **UI / Heading / Body Sans (`--font-sans`):** `'Inter', 'Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Yu Gothic UI', system-ui, sans-serif`
- **Tactical HUD / Timer / Counters (`--font-mono`):** `'JetBrains Mono', ui-monospace, 'Cascadia Mono', Consolas, monospace` with `font-variant-numeric: tabular-nums` on timers, solved counters, and completion percentages.

### Spacing & Touch Targets

| Token | Value | Usage |
|---|---|---|
| `--space-xs` | `0.25rem` (`4px`) | Tight badge & icon gaps |
| `--space-sm` | `0.5rem` (`8px`) | Card internal gaps, button gaps |
| `--space-md` | `1rem` (`16px`) | Container gutters, card padding |
| `--space-lg` | `1.5rem` (`24px`) | Section rhythm |
| `--target-min` | `2.75rem` (`44px`) | Mobile interactive buttons & toggles (`min-h-11`) |

### Shadow & Elevation

| Level | Value | Usage |
|---|---|---|
| `--shadow-sm` | `0 1px 2px rgb(15 23 42 / 0.06)` | Character cards & controls |
| `--shadow-md` | `0 4px 12px rgb(15 23 42 / 0.08)` | Stuck sticky header & status box |
| `--shadow-xl` | `0 20px 32px rgb(15 23 42 / 0.22)` | Native `<dialog>` & countdown card |

---

## Component & Pattern Specs

### Sticky Header (`#sticky-header`)
- Uses `position: sticky; top: 0; z-index: 40;` with CSS `container-type: scroll-state; container-name: sticky-header;` progressive enhancement (`@container sticky-header scroll-state(stuck: top)`).
- Sets dynamic `scroll-padding-top: var(--header-height)` on `html` via `ResizeObserver` so WCAG 2.2 AA Focus Not Obscured is satisfied when tabbing through cards and footer links.
- `.left-bottom-row` collapses smoothly via `grid-template-rows: 1fr` -> `0fr` when `.is-playing` is active (`countdown` or `playing`).
- Speech bubble uses `role="status"`, `aria-live="polite"`, `aria-atomic="true"` so guess feedback is announced without stealing focus from `#answer-input`.

### Controls & Forms (`ControlsBar`)
- Explicit `<label>` (`visually-hidden`) bound via `for="answer-input"`.
- Guess error feedback triggers `.shake` only under `@media (prefers-reduced-motion: no-preference)` without remounting `<input>` (preserving keyboard focus and selected text).
- Copy Result button remains enabled during "Copied!" state (never `disabled` while showing feedback) and announces via an adjacent `role="status"` live region.

### Character Board & Cards (`CharacterBoard`, `CharacterCard`)
- Cards use semantic `<article>` with `min-w-0` and `overflow-wrap: anywhere` so long JP/EN names wrap cleanly at `375px` mobile width (`scrollWidth <= clientWidth`).
- Solved (`.solved`) and Missed (`.missed`) states pair color with explicit Phosphor icons (`CheckCircle`, `XCircle`) and accessible labels (not color alone).

### Native Modal (`GiveUpDialog`)
- Uses native `<dialog>` opened with `showModal()` (no redundant `role="dialog"`, `aria-modal`, or custom focus trap).
- Supports `closedby="any"` plus pointer-bounds backdrop-click fallback; `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop`.
- Cancel button receives `autoFocus` as the safe default in a destructive confirmation.

### Icons & Mascot
- Icons imported exclusively from `@phosphor-icons/react` (`aria-hidden="true"` beside visible text). Zero emoji UI icons.
- Bespoke inline `<svg width="96" height="96" viewBox="0 0 96 96">` tactical Operator Mascot with `normal`, `correct`, and `wrong` expressions (zero external image requests).

---

## Pre-Delivery Checklist

- [x] Zero emoji UI icons (`@phosphor-icons/react` + inline SVG mascot only)
- [x] Zero external image/font URLs (zero 404 risk)
- [x] `cursor-pointer` on enabled interactive buttons/radios
- [x] WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` borders/focus rings)
- [x] `:focus-visible` indicators + `scroll-padding-top` for sticky header
- [x] `prefers-reduced-motion` respected across CSS transitions, `.shake`, and `FireworksCanvas`
- [x] Responsive across `1280x800` desktop and `375x812` mobile (`scrollWidth <= clientWidth`, `min-h-11` touch targets)
