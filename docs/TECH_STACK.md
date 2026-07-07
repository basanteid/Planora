# Technology Stack

## Frontend Framework

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.3.1 | UI component library |
| **TypeScript** | 5.8.3 | Static type checking |
| **Vite** | 5.4.19 | Build tool and dev server (HMR) |
| **React Router DOM** | 6.30.1 | Client-side routing with lazy loading |

---

## Styling

| Technology | Version | Purpose |
|------------|---------|---------|
| **Tailwind CSS** | 3.4.17 | Utility-first CSS framework |
| **tailwindcss-animate** | 1.0.7 | Animation utilities for Tailwind |
| **tailwind-merge** | 2.6.0 | Intelligent Tailwind class merging |
| **class-variance-authority** | 0.7.1 | Component variant management |
| **clsx** | 2.1.1 | Conditional class name joining |

### CSS Architecture
- HSL-based CSS custom properties in `index.css`
- Semantic design tokens (`--primary`, `--background`, etc.)
- Light and dark mode via `.dark` class
- Custom scrollbar styling
- Page entrance animations
- Staggered card animations

---

## UI Component Libraries

| Library | Version | Purpose |
|---------|---------|---------|
| **shadcn/ui** | — | Pre-built accessible component library |
| **Radix UI** | Various | Headless UI primitives (20+ packages) |
| **cmdk** | 1.1.1 | Command palette / search dialog |
| **vaul** | 0.9.9 | Drawer component |
| **sonner** | 1.7.4 | Toast notifications |
| **input-otp** | 1.4.2 | OTP input component |
| **embla-carousel-react** | 8.6.0 | Carousel/slider component |
| **react-day-picker** | 8.10.1 | Date picker component |
| **react-resizable-panels** | 2.1.9 | Resizable panel layouts |

### Radix UI Packages Used
`accordion`, `alert-dialog`, `aspect-ratio`, `avatar`, `checkbox`, `collapsible`, `context-menu`, `dialog`, `dropdown-menu`, `hover-card`, `label`, `menubar`, `navigation-menu`, `popover`, `progress`, `radio-group`, `scroll-area`, `select`, `separator`, `slider`, `slot`, `switch`, `tabs`, `toast`, `toggle`, `toggle-group`, `tooltip`

---

## State Management

| Library | Version | Purpose |
|---------|---------|---------|
| **Zustand** | 5.0.11 | Lightweight state management |

### Store Architecture
- Single store in `src/store/useStore.ts`
- Persist middleware with `planora-store` localStorage key
- Store slices: auth, workspace, project, milestone, task, comment, activity, client, file, note, subject, assignment, notification, appointment, timer

---

## Drag and Drop

| Library | Version | Purpose |
|---------|---------|---------|
| **@dnd-kit/core** | 6.3.1 | Core drag-and-drop engine |
| **@dnd-kit/sortable** | 10.0.0 | Sortable list functionality |
| **@dnd-kit/utilities** | 3.2.2 | Utility helpers |

### Usage
- Kanban board column drag-and-drop
- Sensors: `PointerSensor`, `TouchSensor`
- `DragOverlay` for custom drag preview
- Calendar popup uses native mouse/touch events (not dnd-kit)

---

## Charts & Data Visualization

| Library | Version | Purpose |
|---------|---------|---------|
| **Recharts** | 2.15.4 | Chart components |

### Chart Types Used
- `LineChart` — Tasks over time
- `BarChart` — Time tracked per project
- `PieChart` — Deadline completion rate
- `ProgressBar` — Project progress (custom)

---

## Data & Forms

| Library | Version | Purpose |
|---------|---------|---------|
| **React Hook Form** | 7.61.1 | Form state management |
| **@hookform/resolvers** | 3.10.0 | Schema validation resolvers |
| **Zod** | 3.25.76 | Schema validation |
| **date-fns** | 3.6.0 | Date manipulation utilities |

---

## Data Persistence

| Mechanism | Purpose |
|-----------|---------|
| **localStorage** | Primary data storage via Zustand persist |
| **Zustand persist middleware** | Auto-serialization of entire app state |

### Storage Key
```
planora-store → JSON serialized AppState
```

All CRUD operations happen through Zustand actions which auto-persist to localStorage.

---

## Icons

| Library | Version | Purpose |
|---------|---------|---------|
| **Lucide React** | 0.462.0 | Icon library (400+ icons) |

---

## Data Fetching

| Library | Version | Purpose |
|---------|---------|---------|
| **@tanstack/react-query** | 5.83.0 | Async state management (available for future API integration) |

---

## Theme Management

| Library | Version | Purpose |
|---------|---------|---------|
| **next-themes** | 0.3.0 | Theme provider (light/dark/system) |

---

## PWA

| Feature | Implementation |
|---------|---------------|
| **Manifest** | `public/manifest.json` |
| **Icons** | `public/icons/icon-192.png`, `icon-512.png` |
| **Theme Color** | `#7C3AED` |
| **Display** | `standalone` |

---

## Development Tools

| Tool | Version | Purpose |
|------|---------|---------|
| **ESLint** | 9.32.0 | Code linting |
| **TypeScript ESLint** | 8.38.0 | TS-specific linting rules |
| **Vitest** | 3.2.4 | Unit testing framework |
| **@testing-library/react** | 16.0.0 | React component testing |
| **@testing-library/jest-dom** | 6.0.0 | Custom DOM matchers |
| **jsdom** | 20.0.3 | DOM environment for tests |
| **Prettier** | — | Code formatting (via editor) |

---

## Build & Bundling

| Tool | Configuration |
|------|---------------|
| **Vite** | SWC plugin (`@vitejs/plugin-react-swc`) |
| **PostCSS** | Tailwind CSS + Autoprefixer |
| **TypeScript** | Strict mode, path aliases (`@/` → `src/`) |

---

## Deployment

| Platform | Details |
|----------|---------|
| **Lovable** | Primary hosting platform |
| **Vercel** | Compatible deployment target |
| **Static hosting** | Any static file server (Vite output) |
