# Pages Reference

## Authentication Pages

### Login Page
- **Route:** `/login`
- **Purpose:** User authentication entry point
- **Data:** Email and password form fields
- **Interactions:** Form submission, link to register, error feedback on invalid credentials
- **Empty State:** N/A — always shows login form
- **Redirects:** → `/dashboard` on success, → `/register` for new users

### Register Page
- **Route:** `/register`
- **Purpose:** New user account creation
- **Data:** Name, email, password form fields
- **Interactions:** Form submission with validation, link to login, duplicate email detection
- **Empty State:** N/A — always shows registration form
- **Redirects:** → `/onboarding` on success

---

## Setup Pages

### Onboarding Page
- **Route:** `/onboarding`
- **Purpose:** 3-step guided setup for new users
- **Data:** User role selection, use case selection, workspace configuration
- **Interactions:** Step navigation (next/back/skip), role cards, use case cards, workspace name input
- **Empty State:** N/A — wizard interface
- **Redirects:** → `/dashboard` on completion

### Workspaces Page
- **Route:** `/workspaces`
- **Purpose:** List and manage all user workspaces
- **Data:** All workspaces belonging to the current user
- **Interactions:** Create new workspace, select workspace (sets active), edit, delete
- **Empty State:** Illustration with "No workspaces yet" message and create button

### Create Workspace Page
- **Route:** `/workspaces/new`
- **Purpose:** Create a new workspace
- **Data:** Name, description, type selector, goals textarea
- **Interactions:** Type selection cards, form submission
- **Redirects:** → `/dashboard` with new workspace active

### Edit Workspace Page
- **Route:** `/workspaces/:id/edit`
- **Purpose:** Modify existing workspace details
- **Data:** Pre-filled workspace fields
- **Interactions:** Edit form, save changes
- **Redirects:** → `/workspaces` on save

---

## Main Application Pages

### Dashboard Page
- **Route:** `/dashboard`
- **Layout:** `DashboardLayout` (sidebar + top bar)
- **Purpose:** Central hub showing workspace overview and quick actions
- **Data:** Task stats, project stats, upcoming deadlines, today's appointments, recent tasks, calendar widget, productivity chart
- **Interactions:** Click stat cards to navigate, calendar day click opens floating popup, Quick Add FAB
- **Empty State:** Welcome illustration when workspace has no data

### Projects Page
- **Route:** `/projects`
- **Layout:** `DashboardLayout`
- **Purpose:** Manage all projects in current workspace
- **Data:** Project cards with name, status, deadline, client link, milestone count
- **Interactions:** Create project, edit, delete, change status, view milestones, link to client
- **Empty State:** Illustration with "No projects yet" and create button

### Tasks Page
- **Route:** `/tasks`
- **Layout:** `DashboardLayout`
- **Purpose:** Task management with list and Kanban views
- **Data:** All tasks in current workspace with filtering/sorting
- **Interactions:** Toggle list/Kanban view, create task, drag-and-drop (Kanban), edit, delete, start/stop timer, add comments
- **Empty State:** Illustration with "No tasks yet" and create button

### Clients Page
- **Route:** `/clients`
- **Layout:** `DashboardLayout`
- **Purpose:** CRM for managing client contacts and relationships
- **Data:** Client cards with name, company, email, linked project count
- **Interactions:** Create client, edit, delete, view detail with linked projects
- **Empty State:** Illustration with "No clients yet" and add button

### Deadlines Page
- **Route:** `/deadlines`
- **Layout:** `DashboardLayout`
- **Purpose:** Unified view of all deadlines across tasks, milestones, and projects
- **Data:** Aggregated deadline items grouped by urgency (overdue, today, this week, upcoming)
- **Interactions:** Collapsible sections, click item to navigate to source, today's schedule strip
- **Empty State:** Illustration with "No deadlines" message

### Appointments Page
- **Route:** `/appointments`
- **Layout:** `DashboardLayout`
- **Purpose:** Calendar-based appointment scheduling and management
- **Data:** All appointments in workspace, calendar view with list view toggle
- **Interactions:** Create appointment, set recurrence, set reminder, edit, delete single/group, type selection
- **Empty State:** Illustration with "No appointments" and create button

### Files Page
- **Route:** `/files`
- **Layout:** `DashboardLayout`
- **Purpose:** File explorer for workspace documents
- **Data:** File tree with folders and files, breadcrumb navigation
- **Interactions:** Upload file, create folder, rename, delete (recursive), navigate folders
- **Empty State:** Illustration with "No files yet" and upload button

### Notes Page
- **Route:** `/notes`
- **Layout:** `DashboardLayout`
- **Purpose:** Note-taking with tagging and grid display
- **Data:** Note cards with title, content preview, tags
- **Interactions:** Create note, edit, delete, filter by tags
- **Empty State:** Illustration with "No notes yet" and create button

### Student Planner Page
- **Route:** `/study-planner`
- **Layout:** `DashboardLayout`
- **Purpose:** Academic planning with subjects and assignments
- **Data:** Subjects with assignments, progress indicators
- **Interactions:** Add subject, add assignment, mark complete, track progress
- **Empty State:** Illustration with "No subjects yet" and add button

### Activity Page
- **Route:** `/activity`
- **Layout:** `DashboardLayout`
- **Purpose:** Timeline of all workspace activity
- **Data:** Auto-generated activity entries (project/task/milestone/client events)
- **Interactions:** Scroll through timeline, filter by type
- **Empty State:** "No activity yet" message

### Analytics Page
- **Route:** `/analytics`
- **Layout:** `DashboardLayout`
- **Purpose:** Visual productivity analytics and reports
- **Data:** Charts — tasks over time, project progress, deadline completion rate, time tracked
- **Interactions:** View charts, hover for tooltips, date range selection
- **Empty State:** Illustrations per chart section with "Not enough data" messages

### Settings Page
- **Route:** `/settings`
- **Layout:** `DashboardLayout`
- **Purpose:** Application configuration
- **Data:** Theme setting, notification preferences, account actions
- **Interactions:** Toggle theme (light/dark/system), toggle notification types, change password, delete account
- **Empty State:** N/A — always shows settings form

### Profile Page
- **Route:** `/profile`
- **Layout:** `DashboardLayout`
- **Purpose:** User profile management and stats
- **Data:** User name, email, avatar, stats (tasks completed, projects, notes, time tracked)
- **Interactions:** Edit name/email/avatar, view achievement stats
- **Empty State:** N/A — always shows profile

---

## Utility Pages

### Not Found (404)
- **Route:** `*` (catch-all)
- **Purpose:** Friendly error page for invalid routes
- **Data:** 404 illustration
- **Interactions:** Link back to dashboard
- **Empty State:** N/A — is the empty state

### Documentation Page
- **Route:** `/docs`
- **Purpose:** In-app documentation viewer for development reference
- **Data:** Rendered documentation sections
- **Interactions:** Sidebar navigation, section scrolling, search
- **Note:** Not shown in sidebar navigation — accessible only via direct URL
