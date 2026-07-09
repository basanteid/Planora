import { useEffect, useRef } from 'react';
import { useStore } from '@/store/useStore';
import { isBefore, addDays, addMinutes, addHours, isToday, startOfDay, format } from 'date-fns';

export function useNotificationEngine() {
  const { tasks = [], projects = [], milestones = [], assignments = [], subjects = [], appointments = [], currentWorkspaceId, notifications = [], addNotification } = useStore();
  const lastCheck = useRef<string>('');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!currentWorkspaceId) return;

    const checkKey = `${currentWorkspaceId}-${tasks.length}-${projects.length}-${milestones.length}-${assignments.length}-${(appointments || []).length}`;
    if (lastCheck.current === checkKey) return;
    lastCheck.current = checkKey;

    const now = new Date();
    const threeDays = addDays(now, 3);
    const existingMessages = new Set(notifications.filter(n => n.workspaceId === currentWorkspaceId).map(n => n.message));

    const notify = (message: string, type: 'deadline' | 'completion' | 'unlock' | 'reminder') => {
      if (!existingMessages.has(message)) {
        addNotification({ workspaceId: currentWorkspaceId, message, type });
        existingMessages.add(message);
      }
    };

    tasks.filter(t => t.workspaceId === currentWorkspaceId && t.deadline && t.status !== 'completed').forEach(t => {
      const dl = new Date(t.deadline);
      if (isToday(dl)) notify(`Task "${t.title}" is due today`, 'deadline');
      else if (isBefore(dl, threeDays) && isBefore(now, dl)) notify(`Task "${t.title}" is due in ${Math.ceil((dl.getTime() - now.getTime()) / 86400000)} days`, 'deadline');
    });

    tasks.filter(t => t.workspaceId === currentWorkspaceId && t.status === 'completed').forEach(t => {
      notify(`Task "${t.title}" was completed`, 'completion');
    });

    projects.filter(p => p.workspaceId === currentWorkspaceId && p.deadline && p.status !== 'completed').forEach(p => {
      const dl = new Date(p.deadline);
      if (isToday(dl)) notify(`Project "${p.name}" deadline is today`, 'deadline');
      else if (isBefore(dl, threeDays) && isBefore(now, dl)) notify(`Project "${p.name}" deadline is approaching`, 'deadline');
    });

    milestones.filter(m => {
      const proj = projects.find(p => p.id === m.projectId);
      return proj?.workspaceId === currentWorkspaceId && m.deadline && m.status !== 'completed';
    }).forEach(m => {
      const dl = new Date(m.deadline);
      if (isToday(dl)) notify(`Milestone "${m.name}" is due today`, 'deadline');
      else if (isBefore(dl, threeDays) && isBefore(now, dl)) notify(`Milestone "${m.name}" deadline is approaching`, 'deadline');
    });

    assignments.filter(a => a.workspaceId === currentWorkspaceId && a.dueDate && !a.completed).forEach(a => {
      const dl = new Date(a.dueDate);
      const subj = subjects.find(s => s.id === a.subjectId);
      if (isToday(dl)) notify(`Assignment "${a.title}"${subj ? ` (${subj.name})` : ''} is due today`, 'deadline');
      else if (isBefore(dl, threeDays) && isBefore(now, dl)) notify(`Assignment "${a.title}" deadline is approaching`, 'deadline');
    });

    tasks.filter(t => t.workspaceId === currentWorkspaceId && (t.dependsOn || []).length > 0).forEach(t => {
      const allDepsComplete = (t.dependsOn || []).every(did => {
        const dep = tasks.find(tt => tt.id === did);
        return dep && dep.status === 'completed';
      });
      if (allDepsComplete && t.status !== 'completed') notify(`Task "${t.title}" is now unblocked`, 'unlock');
    });

    // Appointment reminders
    (appointments || []).filter(a => a.workspaceId === currentWorkspaceId && a.reminder !== 'none').forEach(a => {
      if (!isToday(new Date(a.date))) return;
      const apptTime = new Date(`${a.date}T${a.startTime}`);
      if (isBefore(apptTime, now)) return;
      const reminderLabel = a.reminder === '10min' ? '10 minutes' : a.reminder === '30min' ? '30 minutes' : a.reminder === '1hour' ? '1 hour' : '1 day';
      notify(`Your ${a.type} "${a.title}" starts in ${reminderLabel}`, 'reminder');
    });
  }, [tasks, projects, milestones, assignments, subjects, appointments, currentWorkspaceId, notifications, addNotification]);

  // Check reminders every minute
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      lastCheck.current = ''; // force re-check
    }, 60000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);
}
