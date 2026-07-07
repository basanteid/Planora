# Architecture

## Project Structure

```
planora/
├── docs/                          # Project documentation
│   ├── README.md                  # Documentation entry point
│   ├── OVERVIEW.md                # Product vision
│   ├── FEATURES.md                # Feature documentation
│   ├── PAGES.md                   # Page reference
│   ├── COMPONENTS.md              # Component library
│   ├── DESIGN_SYSTEM.md           # Design tokens and styling
│   ├── TECH_STACK.md              # Technology reference
│   ├── ARCHITECTURE.md            # This file
│   ├── DATA_MODELS.md             # TypeScript interfaces
│   ├── USER_FLOWS.md              # User journeys
│   └── CHANGELOG.md               # Version history
│
├── public/
│   ├── favicon.ico                # Browser favicon
│   ├── icons/
│   │   ├── icon-192.png           # PWA icon (192x192)
│   │   └── icon-512.png           # PWA icon (512x512)
│   ├── manifest.json              # PWA web app manifest
│   ├── robots.txt                 # Search engine directives
│   ├── sitemap.xml                # SEO sitemap
│   └── placeholder.svg            # Default placeholder image
│
├── src/
│   ├── assets/
│   │   ├── planora-logo.png       # Main logo asset
│   │   └── illustrations/         # Page-specific illustrations
│   │       ├── dashboard-welcome.png
│   │       ├── empty-contacts.png
│   │       ├── empty-notes.png
│   │       ├── empty-projects.png
│   │       ├── empty-room.png
│   │       ├── empty-workspace.png
│   │       ├── login-workspace.png
│   │       ├── register-welcome.png
│   │       ├── lost-404.png
│   │       ├── onboarding-*.png   # 3 onboarding step illustrations
│   │       ├── tasks-*.png        # Task state illustrations
│   │       ├── settings-gears.png
│   │       ├── profile-badges.png
│   │       └── ...                # 20+ custom illustrations
│   │
│   ├── components/
│   │   ├── layout/                # App shell components
│   │   │   ├── AppSidebar.tsx     # Main sidebar navigation
│   │   │   ├── DashboardLayout.tsx # Layout wrapper with Outlet
│   │   │   ├── TopBar.tsx         # Top navigation bar
│   │   │   ├── GlobalSearchDialog.tsx # Cmd+K search
│   │   │   └── SidebarContext.tsx # Sidebar state context
│   │   │
│   │   ├── calendar/              # Calendar-specific components
│   │   │   └── CalendarWidget.tsx # Calendar + draggable popup
│   │   │
│   │   ├── shared/                # Shared utility components
│   │   │   ├── ErrorBoundary.tsx  # Error boundary wrapper
│   │   │   └── PageLoader.tsx     # Lazy loading fallback
│   │   │
│   │   ├── ui/                    # Shadcn/UI component library
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   └── ... (40+ components)
│   │   │
│   │   ├── NavLink.tsx            # Sidebar nav link
│   │   ├── PlanoraLogo.tsx        # Logo component
│   │   └── QuickAdd.tsx           # FAB speed dial
│   │
│   ├── constants/
│   │   ├── colors.ts              # Module colors, priority/status colors
│   │   ├── config.ts              # App configuration
│   │   └── routes.ts              # Route path constants
│   │
│   ├── hooks/
│   │   ├── use-mobile.tsx         # Mobile breakpoint detection
│   │   ├── use-toast.ts           # Toast notification hook
│   │   └── useNotifications.ts    # Notification logic hook
│   │
│   ├── pages/                     # Page-level components (lazy loaded)
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── OnboardingPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── WorkspacesPage.tsx
│   │   ├── CreateWorkspacePage.tsx
│   │   ├── EditWorkspacePage.tsx
│   │   ├── ProjectsPage.tsx
│   │   ├── TasksPage.tsx
│   │   ├── ClientsPage.tsx
│   │   ├── DeadlinesPage.tsx
│   │   ├── AppointmentsPage.tsx
│   │   ├── FilesPage.tsx
│   │   ├── NotesPage.tsx
│   │   ├── StudyPlannerPage.tsx
│   │   ├── ActivityPage.tsx
│   │   ├── AnalyticsPage.tsx
│   │   ├── SettingsPage.tsx
│   │   ├── ProfilePage.tsx
│   │   ├── NotFound.tsx
│   │   └── Index.tsx
│   │
│   ├── store/
│   │   └── useStore.ts            # Zustand store (single file)
│   │
│   ├── types/
│   │   └── index.ts               # All TypeScript interfaces
│   │
│   ├── utils/
│   │   ├── dateHelpers.ts         # Date formatting utilities
│   │   ├── scoreCalculator.ts     # Productivity score logic
│   │   └── validators.ts          # Input validation functions
│   │
│   ├── lib/
│   │   └── utils.ts               # cn() class merge utility
│   │
│   ├── App.tsx                    # Root component + routes
│   ├── App.css                    # Minimal app styles
│   ├── main.tsx                   # React entry point
│   ├── index.css                  # Global styles + design tokens
│   └── vite-env.d.ts              # Vite type declarations
│
├── index.html                     # HTML entry point
├── tailwind.config.ts             # Tailwind configuration
├── vite.config.ts                 # Vite configuration
├── tsconfig.json                  # TypeScript config
├── vitest.config.ts               # Test configuration
├── components.json                # Shadcn/UI config
└── package.json                   # Dependencies and scripts
```

---

## Naming Conventions

### Files
| Type | Convention | Example |
|------|-----------|---------|
| Pages | PascalCase + `Page` suffix | `TasksPage.tsx` |
| Components | PascalCase | `CalendarWidget.tsx` |
| Hooks | camelCase with `use` prefix | `useNotifications.ts` |
| Utils | camelCase | `dateHelpers.ts` |
| Constants | camelCase | `routes.ts` |
| Types | PascalCase interfaces | `index.ts` |

### Code
| Element | Convention | Example |
|---------|-----------|---------|
| Components | PascalCase | `DashboardLayout` |
| Hooks | camelCase with `use` | `useStore` |
| Interfaces | PascalCase | `Workspace` |
| Constants | SCREAMING_SNAKE | `MODULE_COLORS` |
| Functions | camelCase | `addWorkspace` |
| CSS variables | kebab-case | `--sidebar-background` |

---

## Component Architecture Pattern

### Page Components
Pages are top-level route components. They:
1. Read state from the Zustand store via `useStore`
2. Filter data by `currentWorkspaceId`
3. Compose UI from shared components + local JSX
4. Handle CRUD through store actions
5. Are lazy-loaded via `React.lazy()` for code splitting

```tsx
// Typical page pattern
const TasksPage = () => {
  const { tasks, currentWorkspaceId, addTask, updateTask, deleteTask } = useStore();
  const workspaceTasks = tasks.filter(t => t.workspaceId === currentWorkspaceId);
  
  return (
    <div className="page-enter p-6">
      {/* Page content using workspaceTasks */}
    </div>
  );
};
```

### Layout Components
The `DashboardLayout` wraps authenticated pages with:
- `AppSidebar` (left)
- `TopBar` (top)
- `<Outlet />` (content area)

### UI Components
Shadcn/UI components in `src/components/ui/` are configured with:
- Planora design tokens via CSS variables
- `class-variance-authority` for variants
- `cn()` utility for class merging

---

## State Flow

```
User Interaction
      ↓
Page Component (useStore selector)
      ↓
Zustand Store Action (set/get)
      ↓
State Update (immutable)
      ↓
Zustand Persist Middleware
      ↓
localStorage (auto-serialized)
      ↓
React Re-render (subscribed components)
```

### Store Design
- **Single store** pattern — all state in one Zustand store
- **Persist middleware** — entire state auto-saved to localStorage
- **Workspace scoping** — pages filter data by `currentWorkspaceId`
- **Cascade deletes** — workspace deletion removes all child entities
- **Activity logging** — CRUD actions auto-append to `activities` array

---

## localStorage Structure

All data is stored under a single key:

```
Key: "planora-store"
Value: {
  state: {
    currentUser: User | null,
    users: User[],
    workspaces: Workspace[],
    currentWorkspaceId: string | null,
    projects: Project[],
    milestones: Milestone[],
    tasks: Task[],
    comments: Comment[],
    activities: ActivityEntry[],
    clients: Client[],
    files: FileItem[],
    notes: Note[],
    subjects: Subject[],
    assignments: Assignment[],
    notifications: Notification[],
    appointments: Appointment[],
    activeTimerTaskId: string | null,
    timerStart: number | null
  },
  version: 0
}
```

---

## Routing Architecture

```tsx
// Route tree in App.tsx
<Routes>
  {/* Public routes */}
  <Route path="/" element={<Navigate to="/login" />} />
  <Route path="/login" element={<LoginPage />} />
  <Route path="/register" element={<RegisterPage />} />
  <Route path="/onboarding" element={<OnboardingPage />} />
  <Route path="/workspaces" element={<WorkspacesPage />} />
  <Route path="/workspaces/new" element={<CreateWorkspacePage />} />
  <Route path="/workspaces/:id/edit" element={<EditWorkspacePage />} />
  
  {/* Authenticated routes (DashboardLayout) */}
  <Route element={<DashboardLayout />}>
    <Route path="/dashboard" element={<DashboardPage />} />
    <Route path="/projects" element={<ProjectsPage />} />
    <Route path="/tasks" element={<TasksPage />} />
    <Route path="/clients" element={<ClientsPage />} />
    <Route path="/deadlines" element={<DeadlinesPage />} />
    <Route path="/appointments" element={<AppointmentsPage />} />
    <Route path="/files" element={<FilesPage />} />
    <Route path="/notes" element={<NotesPage />} />
    <Route path="/study-planner" element={<StudyPlannerPage />} />
    <Route path="/activity" element={<ActivityPage />} />
    <Route path="/analytics" element={<AnalyticsPage />} />
    <Route path="/settings" element={<SettingsPage />} />
    <Route path="/profile" element={<ProfilePage />} />
  </Route>
  
  {/* In-app docs (outside DashboardLayout) */}
  <Route path="/docs" element={<DocsPage />} />
  
  {/* 404 */}
  <Route path="*" element={<NotFound />} />
</Routes>
```

All page components are lazy-loaded with `React.lazy()` and wrapped in `<Suspense>` with a `<PageLoader />` fallback.
