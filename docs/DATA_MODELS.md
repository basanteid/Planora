# Data Models

All TypeScript interfaces are defined in `src/types/index.ts`.

---

## User

```typescript
interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  deadlineReminders: boolean;
  sameDayAlerts: boolean;
  taskCompletionNotifs: boolean;
  appointmentReminders: boolean;
  defaultTaskView: 'list' | 'kanban';
  defaultCalendarView: 'monthly' | 'weekly';
  hiddenModules: string[];
}

interface User {
  id: string;              // crypto.randomUUID()
  name: string;
  email: string;
  password: string;        // Plain text (localStorage only)
  avatar?: string;         // Image URL
  preferences?: UserPreferences;
  createdAt: string;       // ISO 8601
}
```

---

## Workspace

```typescript
interface Workspace {
  id: string;
  userId: string;          // Owner reference
  name: string;
  description: string;
  type: string;            // 'freelance' | 'development' | 'study' | 'business' | 'personal'
  goals: string;
  createdAt: string;
}
```

**Cascade on delete:** Removes all projects, tasks, clients, files, notes, subjects, assignments, activities, and appointments within the workspace.

---

## Project

```typescript
interface Project {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  deadline: string;        // ISO date string
  clientId?: string;       // Optional client link
  status: 'active' | 'completed' | 'on-hold';
  createdAt: string;
}
```

**Cascade on delete:** Removes linked tasks and milestones.

---

## Milestone

```typescript
interface Milestone {
  id: string;
  projectId: string;
  name: string;
  description: string;
  deadline: string;
  status: 'not-started' | 'in-progress' | 'completed';
  order: number;           // Display order within project
}
```

---

## Task

```typescript
interface Task {
  id: string;
  projectId?: string;      // Optional project link
  milestoneId?: string;    // Optional milestone link
  workspaceId: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  deadline: string;
  status: 'todo' | 'in-progress' | 'completed';
  dependsOn: string[];     // Array of task IDs this depends on
  timeTracked: number;     // Seconds tracked
  createdAt: string;
}
```

---

## Comment

```typescript
interface Comment {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}
```

---

## Client

```typescript
interface Client {
  id: string;
  workspaceId: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  notes: string;
  projectIds: string[];    // Linked project IDs
  createdAt: string;
}
```

---

## FileItem

```typescript
interface FileItem {
  id: string;
  workspaceId: string;
  projectId?: string;
  parentId?: string;       // Parent folder ID (for nesting)
  name: string;
  type: 'file' | 'folder' | 'shortcut';
  size?: number;           // Bytes
  mimeType?: string;
  dataUrl?: string;        // Base64 encoded file data
  url?: string;
  fileCategory?: string;
  createdAt: string;
}
```

**Cascade on delete:** Recursively deletes all children (files and sub-folders).

---

## Note

```typescript
interface Note {
  id: string;
  workspaceId: string;
  projectId?: string;
  taskId?: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
}
```

---

## Appointment

```typescript
type AppointmentType = 'Meeting' | 'Course' | 'Lecture' | 'Session' | 'Call' | 'Interview' | 'Personal' | 'Other';
type ReminderOption = 'none' | '10min' | '30min' | '1hour' | '1day';
type RecurrenceOption = 'none' | 'daily' | 'weekly' | 'biweekly' | 'monthly';

interface Appointment {
  id: string;
  workspaceId: string;
  title: string;
  type: AppointmentType;
  date: string;            // YYYY-MM-DD
  startTime: string;       // HH:MM
  endTime: string;         // HH:MM
  location: string;
  description: string;
  projectId?: string;
  reminder: ReminderOption;
  recurrence: RecurrenceOption;
  color: string;           // Hex or HSL color
  recurrenceGroupId?: string;
  createdAt: string;
}
```

**Recurrence:** When `recurrence !== 'none'`, up to 12 future occurrences are auto-generated sharing the same `recurrenceGroupId`.

---

## Notification

```typescript
interface Notification {
  id: string;
  workspaceId: string;
  message: string;
  type: 'deadline' | 'completion' | 'unlock' | 'reminder';
  read: boolean;
  createdAt: string;
}
```

---

## ActivityEntry

```typescript
interface ActivityEntry {
  id: string;
  workspaceId: string;
  projectId?: string;
  message: string;
  type: 'task' | 'milestone' | 'project' | 'client' | 'note' | 'general';
  createdAt: string;
}
```

---

## Subject (Student Planner)

```typescript
interface Subject {
  id: string;
  workspaceId: string;
  name: string;
  instructor: string;
  description: string;
}
```

---

## Assignment (Student Planner)

```typescript
interface Assignment {
  id: string;
  subjectId: string;
  workspaceId: string;
  title: string;
  dueDate: string;
  completed: boolean;
}
```

---

## Entity Relationship Diagram

```
User (1) ──── owns ────→ (N) Workspace
                              │
              ┌───────────────┼───────────────┐
              ↓               ↓               ↓
         (N) Project    (N) Client      (N) Subject
              │               │               │
    ┌─────────┼─────────┐    │          (N) Assignment
    ↓         ↓         ↓    │
(N) Task  (N) Milestone (N) FileItem
    │
    ├── (N) Comment
    └── (N) Note (also links to Project)

Workspace also contains:
  - (N) Appointment
  - (N) Notification
  - (N) ActivityEntry
  - (N) Note (workspace-level)
  - (N) FileItem (workspace-level)
```

---

## ID Generation

All entity IDs are generated using `crypto.randomUUID()` which produces v4 UUIDs:

```typescript
function uid() {
  return crypto.randomUUID();
}
```
