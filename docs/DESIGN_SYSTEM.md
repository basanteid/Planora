# Design System

## Brand Identity

- **Product Name:** Planora
- **Logo:** Fluid cursive "P" stroke with gradient fill
- **Logo Gradient:** `#00E5B0` (cyan) → `#0055FF` (blue)
- **Tagline:** "Your work. Organized."
- **Logo File:** `src/assets/planora-logo.png`

---

## Color System — Purple Monochromatic (HSL)

### Primary Palette (Light Mode)

| Token | HSL Value | Hex Approx. | Usage |
|-------|-----------|-------------|-------|
| `--background` | `263 100% 98%` | `#F5F3FF` | Page backgrounds |
| `--foreground` | `263 83% 15%` | `#1A0F36` | Primary text |
| `--card` | `0 0% 100%` | `#FFFFFF` | Card surfaces |
| `--primary` | `263 70% 50%` | `#7C3AED` | Buttons, CTAs, accents |
| `--primary-foreground` | `0 0% 100%` | `#FFFFFF` | Text on primary |
| `--secondary` | `263 100% 98%` | `#F5F3FF` | Secondary backgrounds |
| `--muted` | `263 14% 96%` | `#F4F3F6` | Muted backgrounds |
| `--muted-foreground` | `220 9% 46%` | `#6B7280` | Secondary text |
| `--accent` | `263 100% 96%` | `#EDE9FE` | Hover states, tints |
| `--accent-foreground` | `263 70% 42%` | `#5B21B6` | Accent text |
| `--destructive` | `0 84% 60%` | `#EF4444` | Errors, danger actions |
| `--border` | `263 80% 94%` | `#DDD6FE` | Borders, dividers |
| `--input` | `263 80% 94%` | `#DDD6FE` | Input borders |
| `--ring` | `263 70% 50%` | `#7C3AED` | Focus rings |

### Sidebar Colors (Light Mode)

| Token | HSL Value | Usage |
|-------|-----------|-------|
| `--sidebar-background` | `263 83% 15%` | Deep purple sidebar bg |
| `--sidebar-foreground` | `0 0% 100%` | White sidebar text |
| `--sidebar-primary` | `263 70% 50%` | Active item highlight |
| `--sidebar-accent` | `263 100% 96%` | Hover items |

### Dark Mode Palette

| Token | HSL Value | Usage |
|-------|-----------|-------|
| `--background` | `263 10% 5%` | Near-black page bg |
| `--foreground` | `263 10% 95%` | Light text |
| `--card` | `263 10% 9%` | Dark card surfaces |
| `--primary` | `263 70% 55%` | Brighter purple |
| `--muted` | `263 8% 14%` | Dark muted surfaces |
| `--muted-foreground` | `263 5% 55%` | Dimmed text |
| `--border` | `263 8% 16%` | Subtle dark borders |
| `--sidebar-background` | `263 12% 7%` | Very dark sidebar |

### Status Colors

| Status | Color | Hex | Usage |
|--------|-------|-----|-------|
| Success | Green | `#10B981` | Completed, positive actions |
| Warning | Orange | `#F97316` | Due soon, medium priority |
| Danger | Red | `#EF4444` | Overdue, high priority, errors |
| Info | Blue | `#3B82F6` | General information |

### Priority Colors (Tailwind classes)

| Priority | Background | Text | Dot |
|----------|-----------|------|-----|
| Low | `bg-blue-100` | `text-blue-700` | `bg-blue-500` |
| Medium | `bg-amber-100` | `text-amber-700` | `bg-amber-500` |
| High | `bg-red-100` | `text-red-700` | `bg-red-500` |

### Status Colors (Tailwind classes)

| Status | Background | Text |
|--------|-----------|------|
| Todo | `bg-slate-100` | `text-slate-700` |
| In Progress | `bg-blue-100` | `text-blue-700` |
| Completed | `bg-emerald-100` | `text-emerald-700` |
| Active | `bg-emerald-100` | `text-emerald-700` |
| On Hold | `bg-amber-100` | `text-amber-700` |

### Module Color Identities

| Module | Primary HSL | Light HSL |
|--------|------------|-----------|
| Dashboard | `243, 75%, 59%` | `243, 100%, 96%` |
| Projects | `217, 91%, 60%` | `217, 91%, 95%` |
| Tasks | `24, 95%, 53%` | `24, 95%, 95%` |
| Clients | `160, 84%, 39%` | `160, 84%, 95%` |
| Notes | `263, 70%, 50%` | `263, 70%, 95%` |
| Analytics | `350, 89%, 60%` | `350, 89%, 95%` |
| Study Planner | `199, 89%, 48%` | `199, 89%, 95%` |
| Deadlines | `0, 84%, 60%` | `0, 84%, 95%` |
| Appointments | `172, 66%, 50%` | `172, 66%, 95%` |
| Activity | `38, 92%, 50%` | `38, 92%, 95%` |

---

## Typography

### Font Stack
```css
font-family: 'Inter', system-ui, -apple-system, sans-serif;
```

- **Primary Font:** Inter (Google Fonts) — loaded via CSS import
- **Fallbacks:** system-ui, -apple-system, sans-serif

### Scale
| Level | Size | Weight | Usage |
|-------|------|--------|-------|
| H1 | 28px | 700 | Page titles |
| H2 | 24px | 700 | Section headers |
| H3 | 20px | 600 | Card titles |
| H4 | 18px | 600 | Subsection headers |
| H5 | 16px | 600 | List headers |
| Body | 14px | 400 | Body text |
| Small | 12px | 400 | Captions, labels |
| Tiny | 11px | 500 | Badges, tags |

---

## Spacing Scale (Tailwind)

| Token | Value | Pixels |
|-------|-------|--------|
| `1` | `0.25rem` | 4px |
| `2` | `0.5rem` | 8px |
| `3` | `0.75rem` | 12px |
| `4` | `1rem` | 16px |
| `5` | `1.25rem` | 20px |
| `6` | `1.5rem` | 24px |
| `8` | `2rem` | 32px |
| `10` | `2.5rem` | 40px |
| `12` | `3rem` | 48px |

---

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--radius` | `1rem` (16px) | Base radius |
| `rounded-sm` | `calc(var(--radius) - 4px)` (12px) | Small elements |
| `rounded-md` | `calc(var(--radius) - 2px)` (14px) | Medium elements |
| `rounded-lg` | `var(--radius)` (16px) | Cards, buttons |
| `rounded-2xl` | `20px` | Modals, large cards |
| `rounded-full` | `9999px` | Pills, badges, avatars |

---

## Shadows

```css
/* Card default */
box-shadow: 0 4px 16px rgba(109, 40, 217, 0.08);

/* Card hover */
box-shadow: 0 8px 32px rgba(109, 40, 217, 0.15);

/* Floating card (calendar popup) */
box-shadow: 0 8px 32px rgba(109, 40, 217, 0.18);

/* Floating card while dragging */
box-shadow: 0 16px 48px rgba(109, 40, 217, 0.25);

/* FAB pulse */
box-shadow: 0 4px 20px rgba(124, 58, 237, 0.3);
```

---

## Animations

### Page Enter
```css
@keyframes pageEnter {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
/* Duration: 400ms ease-out */
```

### Card Stagger
```css
@keyframes cardFadeUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
/* Stagger: 50ms per child, up to 12 children */
```

### Hover Lift
```css
.hover-lift:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px -5px rgba(139, 92, 246, 0.15);
}
```

### Accordion
- Duration: 200ms ease-out
- Uses Radix `--radix-accordion-content-height` variable

### Drag Operations
- **During drag:** No CSS transitions — direct `transform` updates via `requestAnimationFrame`
- **Drag start/end:** 150ms transition for shadow and scale changes

---

## Scrollbar Styling

### Default Scrollbar
```css
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: hsl(var(--accent)); }
::-webkit-scrollbar-thumb { background: hsl(var(--primary) / 0.3); }
::-webkit-scrollbar-thumb:hover { background: hsl(var(--primary) / 0.5); }
```

### Sidebar Scrollbar
- Hidden by default (`scrollbar-width: none`)
- Shows thin 4px scrollbar on hover
- Purple-tinted at 15% opacity
