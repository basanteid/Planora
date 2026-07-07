# Features Documentation

## Authentication System

### Registration
- Email and password registration with validation
- Name, email, and password fields required
- Duplicate email detection prevents re-registration
- Auto-login after successful registration
- Redirects to onboarding wizard for first-time users

### Login
- Email/password authentication
- Credentials validated against Zustand persisted store
- Session persisted via localStorage (Zustand persist middleware)
- Invalid credential feedback

### Session Management
- Persistent sessions through Zustand `persist` middleware with `planora-store` key
- Auto-restore session on app reload
- Logout clears `currentUser` and `currentWorkspaceId`

### Account Management
- Change password (requires current password verification)
- Delete account (removes user and clears session)
- Update profile information (name, email, avatar)

---

## Workspace System

### Overview
Workspaces are the top-level organizational unit. All data (projects, tasks, clients, etc.) is scoped to a workspace.

### Workspace Types
- **Freelance** — Client-focused project management
- **Development** — Sprint and code project tracking
- **Study** — Academic subject and assignment management
- **Business** — Corporate project and team management
- **Personal** — Personal productivity and habit tracking

### Features
- Create unlimited workspaces
- Edit workspace name, description, type, and goals
- Delete workspace (cascades: removes all projects, tasks, clients, files, notes, subjects, assignments, activities, and appointments within)
- Switch between workspaces via sidebar or workspace list
- Each workspace type has a distinct gradient color identity

### Workspace Gradients
```
freelance:   violet-500 → purple-600
development: cyan-500 → blue-600
study:       emerald-500 → teal-600
business:    amber-500 → orange-600
personal:    rose-500 → pink-600
```

---

## Onboarding Wizard

### 3-Step Flow
1. **Step 1 — User Role**: Select user type (Student, Freelancer, Developer, Team Member)
2. **Step 2 — Use Case**: Choose primary use case to pre-configure workspace
3. **Step 3 — Workspace Setup**: Name and configure first workspace

### Behavior
- Skip option available on each step
- Workspace auto-created based on selections
- Redirects to Dashboard on completion
- Only shown to new users after registration

---

## Dashboard

### Stat Cards (Primary Row)
- **Tasks Today** — Count of tasks with today's deadline
- **In Progress** — Tasks currently in `in-progress` status
- **Completed** — Total completed tasks in workspace
- **Overdue** — Tasks past deadline and not completed

### Secondary Cards
- **Active Projects** — Projects with `active` status
- **Completed Projects** — Projects with `completed` status
- **Upcoming Deadlines** — Deadlines within next 7 days

### Widgets
- **Productivity Chart** — Weekly task completion line/bar chart (Recharts)
- **Calendar Widget** — Monthly calendar with event dot indicators and draggable day detail popup
- **Today's Appointments** — List of appointments scheduled for today
- **Recent Tasks** — Latest tasks across the workspace

### Quick Add FAB
- Floating Action Button in bottom-right corner
- Speed dial with options: Task, Project, Note, Appointment, Client
- Compact quick-add modals

---

## Project Management

### Project Fields
- Name, description, deadline, status, linked client
- Status options: `active`, `completed`, `on-hold`
- Scoped to current workspace

### Features
- Create, edit, and delete projects
- Link projects to clients (optional)
- Track project deadline
- View linked milestones
- Activity log auto-generated for project events
- Delete cascades: removes linked tasks and milestones

---

## Milestone System

### Fields
- Name, description, deadline, status, display order
- Status: `not-started`, `in-progress`, `completed`

### Features
- Milestones belong to a project
- Visual status badges with color coding
- Reorderable via `order` field
- Activity entries generated on status changes
- Feed into Deadlines page

---

## Task System

### Task Fields
```typescript
{
  title: string
  description: string
  priority: 'low' | 'medium' | 'high'
  deadline: string
  status: 'todo' | 'in-progress' | 'completed'
  dependsOn: string[]     // Task dependency IDs
  timeTracked: number     // Seconds tracked
  projectId?: string      // Optional project link
  milestoneId?: string    // Optional milestone link
}
```

### Views
- **List View** — Tabular display with sorting and filtering
- **Kanban View** — Three-column board (Todo, In Progress, Completed)

### Features
- Create, edit, delete tasks
- Priority levels with color coding (Low=blue, Medium=amber, High=red)
- Task dependencies — tasks can be blocked by other tasks
- Time tracking with start/stop timer (global singleton timer)
- Comments on tasks
- Quick status toggle
- Deadline warnings (approaching and overdue visual indicators)
- Activity log entries on status changes

---

## Kanban Board

### Implementation
- Built with `@dnd-kit/core` and `@dnd-kit/sortable`
- Three columns: Todo, In Progress, Completed
- Drag and drop between columns updates task status
- DragOverlay provides visual feedback during drag
- Sensors: PointerSensor and TouchSensor for cross-device support

### Mobile Behavior
- Tab switcher replaces columns on small screens
- "Move to" button as alternative to drag-and-drop

---

## Client Management

### Client Fields
```typescript
{
  name: string
  company: string
  email: string
  phone: string
  notes: string
  projectIds: string[]
}
```

### Features
- Create, edit, delete clients
- Link clients to multiple projects
- Client detail view with linked projects list
- Client-specific notes
- Activity log entry on client creation

---

## Deadlines Page

### Aggregation
Collects deadlines from three sources:
1. **Tasks** — Task deadlines
2. **Milestones** — Milestone deadlines
3. **Projects** — Project deadlines

### Grouping
- **Overdue** — Past deadline, not completed
- **Due Today** — Deadline matches today
- **This Week** — Within current week
- **Upcoming** — Future deadlines

### Features
- Collapsible sections
- Type badges (Task / Milestone / Project)
- Click to navigate to source item
- Today's Schedule strip at top

---

## Appointments System

### Appointment Fields
```typescript
{
  title: string
  type: 'Meeting' | 'Course' | 'Lecture' | 'Session' | 'Call' | 'Interview' | 'Personal' | 'Other'
  date: string
  startTime: string
  endTime: string
  location: string
  description: string
  projectId?: string
  reminder: 'none' | '10min' | '30min' | '1hour' | '1day'
  recurrence: 'none' | 'daily' | 'weekly' | 'biweekly' | 'monthly'
  color: string
  recurrenceGroupId?: string
}
```

### Features
- Calendar and list view modes
- 8 appointment types with distinct styling
- Recurring appointments auto-generated (up to 12 occurrences)
- Reminder options with in-app notification
- Link appointments to projects
- Color label customization
- Delete single or entire recurrence group

---

## Notes System

### Fields
- Title, content (rich text), tags array
- Optional link to project or task

### Features
- Grid card display layout
- Tag-based organization
- Create, edit, delete notes
- Filter by tags
- Linked to workspace scope

---

## File Management

### File Types
```typescript
type: 'file' | 'folder' | 'shortcut'
```

### Features
- Upload files (stored as dataUrl in localStorage)
- Create nested folder structure
- Rename files and folders
- Delete with recursive child cleanup
- File explorer tree interface
- Scoped to workspace and optionally to project

---

## Student Planner

### Subjects
- Name, instructor, description
- Scoped to workspace

### Assignments
- Title, due date, completion status
- Linked to a subject
- Progress tracking per subject

---

## Analytics Dashboard

### Charts (Recharts)
- **Tasks Over Time** — Line chart of task completions
- **Project Progress** — Horizontal bar chart
- **Deadline Completion Rate** — Donut/pie chart
- **Time Tracked per Project** — Bar chart

### Empty States
- Custom illustrations for each chart when no data exists

---

## Activity Log

### Auto-Generated Events
- Project created/updated
- Task created/status changed
- Milestone created/status changed
- Client added

### Views
- Global workspace activity page (`/activity`)
- Per-project activity section within project detail

---

## Global Search

### Trigger
- Keyboard shortcut: `Ctrl+K` / `Cmd+K`
- Search icon in top bar

### Features
- Real-time search across all content types
- Results categorized by type (projects, tasks, clients, notes)
- Click to navigate to result
- Command palette interface (cmdk library)

---

## Notifications

### Types
- `deadline` — Task/milestone deadline approaching or overdue
- `completion` — Task completed
- `unlock` — Dependency resolved, task unblocked
- `reminder` — Appointment reminder

### Features
- Bell icon with unread count badge in top bar
- Mark individual as read
- Mark all as read
- Notifications scoped to workspace

---

## Quick Add System

### FAB (Floating Action Button)
- Fixed position bottom-right
- Animated pulse effect
- Speed dial with 5 options on click

### Quick Add Options
- New Task
- New Project
- New Note
- New Appointment
- New Client

---

## Profile Page

### Editable Fields
- Name, email, avatar (URL)
- Preferences (theme, notifications)

### Stats Display
- Tasks completed count
- Total projects count
- Total notes count
- Time tracked (formatted)

---

## Settings Page

### Sections
- **Appearance** — Theme toggle (Light / Dark / System)
- **Notifications** — Toggle preferences for deadline reminders, same-day alerts, task completion, appointment reminders
- **Account** — Change password, delete account

---

## Dark Mode

### Implementation
- CSS class-based (`dark` class on root)
- Complete HSL color system for dark theme in `index.css`
- Toggled via Settings or system preference
- Persisted in user preferences

### Dark Theme Colors
```css
--background: 263 10% 5%;     /* Near black with purple tint */
--card: 263 10% 9%;           /* Dark surface */
--primary: 263 70% 55%;       /* Brighter purple for dark bg */
--muted: 263 8% 14%;          /* Subtle dark surface */
--border: 263 8% 16%;         /* Subtle dark borders */
```

---

## Calendar Widget

### Monthly View
- Full month grid with navigation
- Event dots indicating appointments, tasks, milestones per day
- Color-coded dots by event type

### Day Detail Popup
- **Floating draggable card** (no backdrop/overlay)
- Drag via header using `requestAnimationFrame` + CSS `transform`
- Viewport boundary clamping
- Touch and mouse drag support
- Grouped event sections (Appointments, Tasks, Milestones, Assignments)
- Empty state with add prompt
- "Drag to move" hint on first open (localStorage flag)

---

## PWA Support

### Manifest
- App name: Planora
- Theme color: `#7C3AED`
- Icons: 192px and 512px variants
- Display: standalone

### Features
- Installable on desktop and mobile
- Offline-capable via service worker caching
- Responsive viewport meta tag
