# User Flows

## Flow 1 — New User Registration

```
Landing Page → /login
      ↓
Click "Create Account"
      ↓
/register → Enter name, email, password
      ↓
Submit → User created in Zustand store
      ↓
Auto-login → currentUser set
      ↓
Redirect → /onboarding
      ↓
Step 1: Select role (Student / Freelancer / Developer / Team Member)
      ↓
Step 2: Choose primary use case
      ↓
Step 3: Name and configure first workspace
      ↓
Workspace created → currentWorkspaceId set
      ↓
Redirect → /dashboard (empty state with welcome illustration)
```

---

## Flow 2 — Returning User Login

```
App loads → main.tsx renders App
      ↓
Zustand persist hydrates from localStorage
      ↓
If currentUser exists:
  → Session restored, user stays on current route
  → If on /login, redirect to /dashboard
      ↓
If currentUser is null:
  → Show login form
  → Enter email + password
  → Validate against users array
  → Set currentUser + restore last workspace
  → Redirect → /dashboard
```

---

## Flow 3 — Create and Manage a Project

```
/dashboard → Click "Projects" in sidebar (or Quick Add → Project)
      ↓
/projects → Click "New Project" button
      ↓
Modal opens → Enter name, description, deadline
      ↓
Optionally link to a client
      ↓
Submit → Project created, activity logged
      ↓
Project appears in list → Click to expand
      ↓
Add milestones: name, deadline, status tracking
      ↓
Add tasks to project: title, priority, deadline
      ↓
Track progress via status updates
      ↓
View project activity in activity section
```

---

## Flow 4 — Daily Task Management

```
/dashboard → View "Tasks Today" stat card
      ↓
Click stat card or sidebar "Tasks"
      ↓
/tasks → Toggle between List and Kanban views
      ↓
Kanban: Drag tasks between Todo → In Progress → Completed
      ↓
List: Click task row to edit, toggle status
      ↓
Start timer → Work on task → Stop timer
      ↓
Mark complete → Status updates, activity logged
      ↓
Notification generated for dependency unlocks
      ↓
/analytics → View productivity charts
```

---

## Flow 5 — Client Project Workflow

```
/clients → Click "Add Client"
      ↓
Enter client details: name, company, email, phone, notes
      ↓
Activity logged → Client appears in list
      ↓
/projects → Create new project
      ↓
Link project to client via clientId
      ↓
Add tasks and milestones to project
      ↓
Track time per task
      ↓
/clients → Click client → View linked projects
      ↓
Generate report (future: PDF export)
```

---

## Flow 6 — Student Daily Workflow

```
/dashboard → Check today's deadlines and appointments
      ↓
/study-planner → View subjects and assignments
      ↓
Add new assignment with due date
      ↓
/deadlines → View all upcoming deadlines
      ↓
Group view: Overdue → Today → This Week → Upcoming
      ↓
/appointments → Check lecture/course schedule
      ↓
Calendar view shows recurring lectures
      ↓
Mark assignments complete → Track progress
```

---

## Flow 7 — Scheduling an Appointment

```
/appointments → Click "New Appointment"
      ↓
Select type: Meeting / Course / Lecture / Session / Call / Interview / Personal / Other
      ↓
Enter: title, date, start time, end time, location
      ↓
Set recurrence: None / Daily / Weekly / Biweekly / Monthly
      ↓
If recurring → Up to 12 future occurrences auto-generated
      ↓
Set reminder: None / 10 min / 30 min / 1 hour / 1 day before
      ↓
Optionally link to project
      ↓
Choose color label
      ↓
Submit → Appointment(s) created
      ↓
Appears on calendar as colored dot
      ↓
Click day → Floating popup shows appointment details
      ↓
Reminder triggers → Notification appears in bell
```

---

## Flow 8 — Global Search

```
Any page → Press Ctrl+K (or Cmd+K on Mac)
      ↓
OR click search icon in TopBar
      ↓
GlobalSearchDialog opens (cmdk command palette)
      ↓
Type search query → Real-time filtering
      ↓
Results categorized: Projects / Tasks / Clients / Notes
      ↓
Click result → Navigate to relevant page
      ↓
Dialog closes → Page displays selected item
```

---

## Flow 9 — Deadline Management

```
/deadlines → View aggregated deadlines
      ↓
Sections: Overdue (red) → Due Today → This Week → Upcoming
      ↓
Each item shows: type badge, title, deadline date
      ↓
Click overdue task → Navigates to /tasks
      ↓
Update task status or extend deadline
      ↓
Return to /deadlines → Item moved to appropriate section
      ↓
Complete task → Removed from deadlines view
```

---

## Flow 10 — Workspace Switching

```
Sidebar → Click workspace name/selector
      ↓
/workspaces → View all workspaces
      ↓
Click workspace → setCurrentWorkspace(id)
      ↓
All pages now filter data by new workspaceId
      ↓
Dashboard refreshes with new workspace stats
      ↓
Tasks, projects, clients — all scoped to selected workspace
```

---

## Flow 11 — Quick Add

```
Any dashboard page → Click FAB (bottom-right)
      ↓
Speed dial fans out: Task / Project / Note / Appointment / Client
      ↓
Click option (e.g., "Task")
      ↓
Compact modal opens with minimal fields
      ↓
Enter title, priority, deadline
      ↓
Submit → Task created in current workspace
      ↓
Toast confirmation → Modal closes
      ↓
Optional: "Save & Add Another" to batch create
```

---

## Flow 12 — Theme and Settings

```
/settings → Appearance section
      ↓
Select theme: Light / Dark / System
      ↓
Theme applied immediately via .dark class toggle
      ↓
Persisted in user preferences → Restored on next visit
      ↓
Notification toggles: deadline reminders, same-day alerts, etc.
      ↓
Account section: change password, delete account
```
