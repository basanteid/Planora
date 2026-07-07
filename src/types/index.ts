export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  deadlineReminders: boolean;
  sameDayAlerts: boolean;
  taskCompletionNotifs: boolean;
  appointmentReminders: boolean;
  defaultTaskView: 'list' | 'kanban';
  defaultCalendarView: 'monthly' | 'weekly';
  hiddenModules: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  avatar?: string;
  phone?: string;
  authMethod?: 'email' | 'google';
  preferences?: UserPreferences;
  createdAt: string;
}

export interface UserSession {
  userId: string;
  email: string;
  name: string;
  loginTime: string;
}

export interface Workspace {
  id: string;
  userId: string;
  name: string;
  description: string;
  type: string;
  goals: string;
  createdAt: string;
}

export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  deadline: string;
  status: 'active' | 'completed' | 'on-hold';
  createdAt: string;
}

export interface Milestone {
  id: string;
  projectId: string;
  name: string;
  description: string;
  deadline: string;
  status: 'not-started' | 'in-progress' | 'completed';
  order: number;
}

export interface Task {
  id: string;
  projectId?: string;
  milestoneId?: string;
  workspaceId: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  deadline: string;
  status: 'todo' | 'in-progress' | 'completed';
  dependsOn: string[];
  createdAt: string;
  completedAt?: string;
}

export interface Comment {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  workspaceId: string;
  message: string;
  type: 'deadline' | 'completion' | 'unlock' | 'reminder';
  read: boolean;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  workspaceId: string;
  projectId?: string;
  message: string;
  type: 'task' | 'milestone' | 'project' | 'note' | 'general';
  createdAt: string;
}

export interface FileItem {
  id: string;
  workspaceId: string;
  projectId?: string;
  parentId?: string;
  name: string;
  type: 'file' | 'folder' | 'shortcut';
  size?: number;
  mimeType?: string;
  dataUrl?: string;
  url?: string;
  fileCategory?: string;
  createdAt: string;
}

export interface Note {
  id: string;
  workspaceId: string;
  projectId?: string;
  taskId?: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
}

