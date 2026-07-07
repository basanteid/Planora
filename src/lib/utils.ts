import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, isToday, isTomorrow, isPast, differenceInDays } from 'date-fns';
import { z } from 'zod';

// === Tailwind Utilities ===
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// === Date Helpers ===
export function formatDate(dateStr: string, fmt: string = 'MMM d, yyyy'): string {
  try {
    return format(new Date(dateStr), fmt);
  } catch {
    return dateStr;
  }
}

export function formatRelative(dateStr: string): string {
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
  } catch {
    return dateStr;
  }
}

export function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return `${seconds}s`;
}

export function getDeadlineStatus(dateStr: string): 'overdue' | 'today' | 'tomorrow' | 'upcoming' | 'none' {
  if (!dateStr) return 'none';
  const date = new Date(dateStr);
  if (isPast(date) && !isToday(date)) return 'overdue';
  if (isToday(date)) return 'today';
  if (isTomorrow(date)) return 'tomorrow';
  return 'upcoming';
}

export function daysUntil(dateStr: string): number {
  return differenceInDays(new Date(dateStr), new Date());
}

// === Formatters ===
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

// === Validators ===
export const emailSchema = z.string().trim().email('Invalid email address').max(255);

export const passwordSchema = z.string().min(6, 'Password must be at least 6 characters').max(128);

export const nameSchema = z.string().trim().min(1, 'Name is required').max(100, 'Name must be less than 100 characters');

export const titleSchema = z.string().trim().min(1, 'Title is required').max(200, 'Title must be less than 200 characters');

export const descriptionSchema = z.string().max(2000, 'Description must be less than 2000 characters').optional();

export function validateEmail(email: string): boolean {
  return emailSchema.safeParse(email).success;
}

export function validatePassword(password: string): boolean {
  return passwordSchema.safeParse(password).success;
}

export function sanitizeInput(input: string): string {
  return input.replace(/[<>]/g, '').trim();
}

// === Score Calculator ===
export function calculateProductivityScore(
  completedTasks: number,
  totalTasks: number,
  onTimeTasks: number,
): { score: number; completionRate: number; onTimeRate: number; level: 'high' | 'medium' | 'low' } {
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  const onTimeRate = completedTasks > 0 ? (onTimeTasks / completedTasks) * 100 : 0;
  const score = Math.round(completionRate * 0.6 + onTimeRate * 0.4);
  const level = score >= 70 ? 'high' : score >= 40 ? 'medium' : 'low';
  return { score, completionRate, onTimeRate, level };
}

export function getScoreMessage(level: 'high' | 'medium' | 'low'): string {
  switch (level) {
    case 'high': return "You're crushing it! Keep up the great work 🚀";
    case 'medium': return "Good progress! A little more consistency and you'll be unstoppable 💪";
    case 'low': return "Every journey starts somewhere — let's build momentum! 🌱";
  }
}

export function getScoreColor(level: 'high' | 'medium' | 'low') {
  switch (level) {
    case 'high': return { text: 'text-emerald-500', stroke: 'stroke-emerald-500' };
    case 'medium': return { text: 'text-amber-500', stroke: 'stroke-amber-500' };
    case 'low': return { text: 'text-red-500', stroke: 'stroke-red-500' };
  }
}

// === Constants: Colors ===
export const MODULE_COLORS = {
  dashboard: { primary: 'hsl(243, 75%, 59%)', light: 'hsl(243, 100%, 96%)' },
  projects: { primary: 'hsl(217, 91%, 60%)', light: 'hsl(217, 91%, 95%)' },
  tasks: { primary: 'hsl(24, 95%, 53%)', light: 'hsl(24, 95%, 95%)' },
  clients: { primary: 'hsl(160, 84%, 39%)', light: 'hsl(160, 84%, 95%)' },
  notes: { primary: 'hsl(263, 70%, 50%)', light: 'hsl(263, 70%, 95%)' },
  analytics: { primary: 'hsl(350, 89%, 60%)', light: 'hsl(350, 89%, 95%)' },
  studyPlanner: { primary: 'hsl(199, 89%, 48%)', light: 'hsl(199, 89%, 95%)' },
  deadlines: { primary: 'hsl(0, 84%, 60%)', light: 'hsl(0, 84%, 95%)' },
  appointments: { primary: 'hsl(172, 66%, 50%)', light: 'hsl(172, 66%, 95%)' },
  workspaces: { primary: 'hsl(263, 70%, 50%)', light: 'hsl(263, 70%, 95%)' },
  activity: { primary: 'hsl(38, 92%, 50%)', light: 'hsl(38, 92%, 95%)' },
} as const;

export const PRIORITY_COLORS = {
  low: { 
    bg: 'bg-emerald-50 text-emerald-600 border-emerald-200', 
    border: '#10B981',
    dot: 'bg-emerald-500' 
  },
  medium: { 
    bg: 'bg-orange-50 text-orange-600 border-orange-200', 
    border: '#F97316',
    dot: 'bg-orange-500' 
  },
  high: { 
    bg: 'bg-red-50 text-red-600 border-red-200', 
    border: '#EF4444',
    dot: 'bg-red-500' 
  },
} as const;

export const STATUS_COLORS = {
  todo: { 
    bg: 'bg-gray-100 text-gray-600',
    dot: 'bg-gray-400'
  },
  'in-progress': { 
    bg: 'bg-violet-100 text-violet-700',
    dot: 'bg-violet-500'
  },
  completed: { 
    bg: 'bg-emerald-100 text-emerald-700',
    dot: 'bg-emerald-500'
  },
  active: { bg: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  'on-hold': { bg: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
} as const;

export const WORKSPACE_GRADIENTS: Record<string, string> = {
  freelance: 'from-violet-500 to-purple-600',
  development: 'from-cyan-500 to-blue-600',
  study: 'from-emerald-500 to-teal-600',
  business: 'from-amber-500 to-orange-600',
  personal: 'from-rose-500 to-pink-600',
} as const;

// === Constants: Config ===
export const APP_CONFIG = {
  name: 'Planora',
  tagline: 'Your All-in-One Productivity Workspace',
  description: 'Manage projects, track tasks, organize notes, and boost your productivity — all in one beautiful workspace.',
  themeColor: '#0055FF',
  backgroundColor: '#F8F9FC',
  storageKey: 'planora-store',
  maxRecentActivities: 10,
  maxNotifications: 30,
  searchDebounceMs: 200,
  timerTickMs: 1000,
  notificationCheckMs: 60000,
} as const;

// === Constants: Routes ===
export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  ONBOARDING: '/onboarding',
  WORKSPACES: '/workspaces',
  WORKSPACE_NEW: '/workspaces/new',
  WORKSPACE_EDIT: (id: string) => `/workspaces/${id}/edit`,
  DASHBOARD: '/dashboard',
  PROJECTS: '/projects',
  TASKS: '/tasks',
  CLIENTS: '/clients',
  DEADLINES: '/deadlines',
  APPOINTMENTS: '/appointments',
  FILES: '/files',
  NOTES: '/notes',
  STUDY_PLANNER: '/study-planner',
  ACTIVITY: '/activity',
  ANALYTICS: '/analytics',
  SETTINGS: '/settings',
  PROFILE: '/profile',
} as const;
