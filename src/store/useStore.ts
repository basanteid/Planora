import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserSession, Workspace, Project, Milestone, Task, Comment, Notification, Appointment } from '@/types';
import { addDays, addWeeks, addMonths } from 'date-fns';

function uid() {
  return crypto.randomUUID();
}

function generateRecurrences(appt: Omit<Appointment, 'id' | 'createdAt'>, count: number = 12): Omit<Appointment, 'id' | 'createdAt'>[] {
  if (appt.recurrence === 'none') return [];
  const results: Omit<Appointment, 'id' | 'createdAt'>[] = [];
  const groupId = appt.recurrenceGroupId || uid();
  for (let i = 1; i <= count; i++) {
    const baseDate = new Date(appt.date);
    let nextDate: Date;
    switch (appt.recurrence) {
      case 'daily': nextDate = addDays(baseDate, i); break;
      case 'weekly': nextDate = addWeeks(baseDate, i); break;
      case 'biweekly': nextDate = addWeeks(baseDate, i * 2); break;
      case 'monthly': nextDate = addMonths(baseDate, i); break;
      default: return results;
    }
    results.push({ ...appt, date: nextDate.toISOString().split('T')[0], recurrenceGroupId: groupId });
  }
  return results;
}

// ─── localStorage helpers for planora_users ───
function getStoredUsers(): User[] {
  try {
    return JSON.parse(localStorage.getItem('planora_users') || '[]');
  } catch {
    return [];
  }
}

function saveStoredUsers(users: User[]) {
  localStorage.setItem('planora_users', JSON.stringify(users));
}

function getStoredSession(): UserSession | null {
  try {
    return JSON.parse(localStorage.getItem('planora_session') || 'null');
  } catch {
    return null;
  }
}

function saveSession(session: UserSession) {
  localStorage.setItem('planora_session', JSON.stringify(session));
}

function clearSession() {
  localStorage.removeItem('planora_session');
}

interface AppState {
  currentUser: User | null;
  register: (name: string, email: string, password: string) => boolean;
  login: (email: string, password: string) => boolean;
  loginGoogle: (name: string, email: string) => void;
  logout: () => void;
  restoreSession: () => boolean;
  updateUser: (data: Partial<User>) => void;
  changePassword: (currentPw: string, newPw: string) => boolean;
  deleteAccount: () => void;

  workspaces: Workspace[];
  currentWorkspaceId: string | null;
  addWorkspace: (w: Omit<Workspace, 'id' | 'userId' | 'createdAt'>) => void;
  updateWorkspace: (id: string, w: Partial<Workspace>) => void;
  deleteWorkspace: (id: string) => void;
  setCurrentWorkspace: (id: string) => void;

  projects: Project[];
  addProject: (p: Omit<Project, 'id' | 'createdAt'>) => void;
  updateProject: (id: string, p: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  milestones: Milestone[];
  addMilestone: (m: Omit<Milestone, 'id'>) => void;
  updateMilestone: (id: string, m: Partial<Milestone>) => void;
  deleteMilestone: (id: string) => void;

  tasks: Task[];
  addTask: (t: Omit<Task, 'id' | 'createdAt' | 'dependsOn'> & { dependsOn?: string[] }) => void;
  updateTask: (id: string, t: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  comments: Comment[];
  addComment: (c: Omit<Comment, 'id' | 'createdAt'>) => void;
  deleteComment: (id: string) => void;


  notifications: Notification[];
  addNotification: (n: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,

      // ─── REGISTER ───
      register: (name, email, password) => {
        const users = getStoredUsers();
        if (users.find(u => u.email === email)) return false;
        const user: User = {
          id: uid(),
          name,
          email,
          password,
          avatar: '',
          phone: '',
          authMethod: 'email',
          createdAt: new Date().toISOString(),
        };
        users.push(user);
        saveStoredUsers(users);
        saveSession({
          userId: user.id,
          email: user.email,
          name: user.name,
          loginTime: new Date().toISOString(),
        });
        set({ currentUser: user });
        return true;
      },

      // ─── LOGIN ───
      login: (email, password) => {
        const users = getStoredUsers();
        const user = users.find(u => u.email === email);
        if (!user) return false;
        // Google accounts have no password — don't allow password login
        if (user.authMethod === 'google') return false;
        if (user.password !== password) return false;
        saveSession({
          userId: user.id,
          email: user.email,
          name: user.name,
          loginTime: new Date().toISOString(),
        });
        set({ currentUser: user });
        return true;
      },

      // ─── LOGIN GOOGLE ───
      loginGoogle: (name, email) => {
        const users = getStoredUsers();
        let user = users.find(u => u.email === email);
        if (!user) {
          user = {
            id: uid(),
            name,
            email,
            avatar: '',
            phone: '',
            authMethod: 'google',
            createdAt: new Date().toISOString(),
          };
          users.push(user);
          saveStoredUsers(users);
        }
        saveSession({
          userId: user.id,
          email: user.email,
          name: user.name,
          loginTime: new Date().toISOString(),
        });
        set({ currentUser: user });
      },

      // ─── LOGOUT ───
      logout: () => {
        clearSession();
        set({ currentUser: null, currentWorkspaceId: null });
        // planora_users is NOT touched — accounts persist forever
      },

      // ─── RESTORE SESSION (called on app start) ───
      restoreSession: () => {
        const session = getStoredSession();
        if (!session) {
          set({ currentUser: null });
          return false;
        }
        const users = getStoredUsers();
        const user = users.find(u => u.id === session.userId);
        if (!user) {
          // stale session — account was deleted
          clearSession();
          set({ currentUser: null });
          return false;
        }
        set({ currentUser: user });
        return true;
      },

      // ─── UPDATE USER ───
      updateUser: (data) => {
        const { currentUser } = get();
        if (!currentUser) return;
        const updated = { ...currentUser, ...data };
        // Update in planora_users
        const users = getStoredUsers();
        saveStoredUsers(users.map(u => u.id === currentUser.id ? updated : u));
        set({ currentUser: updated });
      },

      // ─── CHANGE PASSWORD ───
      changePassword: (currentPw, newPw) => {
        const { currentUser } = get();
        if (!currentUser || currentUser.password !== currentPw) return false;
        const updated = { ...currentUser, password: newPw };
        const users = getStoredUsers();
        saveStoredUsers(users.map(u => u.id === currentUser.id ? updated : u));
        set({ currentUser: updated });
        return true;
      },

      // ─── DELETE ACCOUNT ───
      deleteAccount: () => {
        const { currentUser } = get();
        if (!currentUser) return;
        // Remove from planora_users
        const users = getStoredUsers();
        saveStoredUsers(users.filter(u => u.id !== currentUser.id));
        // Clear session
        clearSession();
        set({
          currentUser: null,
          currentWorkspaceId: null,
        });
      },

      workspaces: [],
      currentWorkspaceId: null,
      addWorkspace: (w) => {
        const ws: Workspace = { ...w, id: uid(), userId: get().currentUser!.id, createdAt: new Date().toISOString() };
        set(s => ({ workspaces: [...s.workspaces, ws], currentWorkspaceId: ws.id }));
      },
      updateWorkspace: (id, w) => set(s => ({ workspaces: s.workspaces.map(x => x.id === id ? { ...x, ...w } : x) })),
      deleteWorkspace: (id) => set(s => ({
        workspaces: s.workspaces.filter(x => x.id !== id),
        currentWorkspaceId: s.currentWorkspaceId === id ? null : s.currentWorkspaceId,
        projects: s.projects.filter(x => x.workspaceId !== id),
        tasks: s.tasks.filter(x => x.workspaceId !== id),
        appointments: (s.appointments || []).filter(x => x.workspaceId !== id),
      })),
      setCurrentWorkspace: (id) => set({ currentWorkspaceId: id }),

      projects: [],
      addProject: (p) => {
        set(s => ({
          projects: [...s.projects, { ...p, id: uid(), createdAt: new Date().toISOString() }],
        }));
      },
      updateProject: (id, p) => set(s => ({ projects: s.projects.map(x => x.id === id ? { ...x, ...p } : x) })),
      deleteProject: (id) => set(s => ({
        projects: s.projects.filter(x => x.id !== id),
        tasks: s.tasks.filter(x => x.projectId !== id),
        milestones: s.milestones.filter(x => x.projectId !== id),
      })),

      milestones: [],
      addMilestone: (m) => {
        set(s => ({
          milestones: [...s.milestones, { ...m, id: uid() }],
        }));
      },
      updateMilestone: (id, m) => set(s => ({ milestones: s.milestones.map(x => x.id === id ? { ...x, ...m } : x) })),
      deleteMilestone: (id) => set(s => ({ milestones: s.milestones.filter(x => x.id !== id) })),

      tasks: [],
      addTask: (t) => {
        set(s => ({
          tasks: [...s.tasks, { ...t, id: uid(), createdAt: new Date().toISOString(), dependsOn: t.dependsOn || [] }],
        }));
      },
      updateTask: (id, t) => set(s => ({
        tasks: s.tasks.map(x => {
          if (x.id !== id) return x;
          const updated = { ...x, ...t };
          // Auto-set completedAt when status changes to 'completed'
          if (t.status === 'completed' && x.status !== 'completed') {
            updated.completedAt = new Date().toISOString();
          } else if (t.status && t.status !== 'completed') {
            // Clear completedAt if un-completing the task
            updated.completedAt = undefined;
          }
          return updated;
        }),
      })),
      deleteTask: (id) => set(s => ({ tasks: s.tasks.filter(x => x.id !== id) })),

      comments: [],
      addComment: (c) => set(s => ({ comments: [...s.comments, { ...c, id: uid(), createdAt: new Date().toISOString() }] })),
      deleteComment: (id) => set(s => ({ comments: s.comments.filter(x => x.id !== id) })),

      notifications: [],
      addNotification: (n) => set(s => ({ notifications: [...s.notifications, { ...n, id: uid(), read: false, createdAt: new Date().toISOString() }] })),
      markNotificationRead: (id) => set(s => ({ notifications: s.notifications.map(n => n.id === id ? { ...n, read: true } : n) })),
      markAllNotificationsRead: () => set(s => ({ notifications: s.notifications.map(n => ({ ...n, read: true })) })),

    }),
    {
      name: 'planora-store',
      // Exclude currentUser from persistence — session is managed via planora_session
      partialize: (state) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { currentUser, ...rest } = state;
        return rest;
      },
    }
  )
);
