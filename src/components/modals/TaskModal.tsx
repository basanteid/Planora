import React, { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Check, Calendar, Lock, CheckSquare } from 'lucide-react';
import type { Task } from '@/types';

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  editId?: string | null;
  initialStatus?: Task['status'];
  mode?: 'quick' | 'full';
}

export function TaskModal({ open, onClose, editId, initialStatus = 'todo', mode = 'full' }: TaskModalProps) {
  const { tasks, projects, currentWorkspaceId, addTask, updateTask } = useStore();
  const { toast } = useToast();

  const [form, setForm] = useState<{
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    deadline: string;
    status: 'todo' | 'in-progress' | 'completed';
    projectId: string;
    dependsOn: string[];
  }>({
    title: '',
    description: '',
    priority: 'medium',
    deadline: '',
    status: initialStatus,
    projectId: '',
    dependsOn: []
  });

  const wProjects = projects.filter(p => p.workspaceId === currentWorkspaceId);
  const wTasks = tasks.filter(t => t.workspaceId === currentWorkspaceId);

  useEffect(() => {
    if (open) {
      if (editId) {
        const t = tasks.find(x => x.id === editId);
        if (t) {
          setForm({
            title: t.title,
            description: t.description,
            priority: t.priority,
            deadline: t.deadline,
            status: t.status,
            projectId: t.projectId || 'none',
            dependsOn: t.dependsOn || []
          });
        }
      } else {
        setForm({
          title: '',
          description: '',
          priority: 'medium',
          deadline: '',
          status: initialStatus,
          projectId: 'none',
          dependsOn: []
        });
      }
    }
  }, [open, editId, initialStatus, tasks]);

  const save = (another = false) => {
    if (!form.title.trim() || !currentWorkspaceId) return;

    const taskData = {
      ...form,
      projectId: form.projectId === 'none' ? undefined : form.projectId,
      workspaceId: currentWorkspaceId
    };

    if (editId) {
      updateTask(editId, taskData);
      toast({ title: '✅ Task updated', description: form.title.trim() });
    } else {
      addTask(taskData);
      toast({ title: '✅ Task created', description: form.title.trim() });
    }

    if (another && !editId) {
      setForm({
        title: '',
        description: '',
        priority: 'medium',
        deadline: '',
        status: initialStatus,
        projectId: 'none',
        dependsOn: []
      });
    } else {
      onClose();
    }
  };

  const isQuick = mode === 'quick';

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent aria-describedby={undefined} className={`${isQuick ? 'sm:max-w-md' : 'max-w-lg'} rounded-[20px] p-0 gap-0 overflow-hidden`}>
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-border bg-accent/30">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-bold text-foreground">
              {isQuick && <CheckSquare className="w-5 h-5 text-amber-500" />}
              {editId ? 'Edit Task' : isQuick ? 'Quick Task' : 'New Task'}
            </DialogTitle>
            {!isQuick && <p className="text-sm text-muted-foreground mt-1">{editId ? 'Update the details below' : 'Fill in the details to create a new task'}</p>}
          </DialogHeader>
        </div>

        {/* Form body */}
        <div className={`px-6 py-5 space-y-5 ${!isQuick ? 'max-h-[60vh] overflow-y-auto' : ''}`}>
          {/* Title */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-foreground">Title <span className="text-destructive">*</span></Label>
            <Input
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="What needs to be done?"
              autoFocus
              className="h-11 rounded-xl border-border bg-background px-4 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:border-primary transition-all"
            />
          </div>

          {!isQuick && (
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-foreground">Description</Label>
              <Textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                rows={3}
                placeholder="Add more details about this task..."
                className="rounded-xl border-border bg-background px-4 py-3 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:border-primary transition-all resize-none"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-foreground">Priority</Label>
              <Select value={form.priority} onValueChange={v => setForm({ ...form, priority: v as any })}>
                <SelectTrigger className="h-11 rounded-xl border-border bg-background focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="low"><span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />Low</span></SelectItem>
                  <SelectItem value="medium"><span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-orange-500" />Medium</span></SelectItem>
                  <SelectItem value="high"><span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-red-500" />High</span></SelectItem>
                </SelectContent>
              </Select>
            </div>
            {!isQuick ? (
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-foreground">Status</Label>
                <Select value={form.status} onValueChange={v => setForm({ ...form, status: v as any })}>
                  <SelectTrigger className="h-11 rounded-xl border-border bg-background focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="todo"><span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-gray-400" />Todo</span></SelectItem>
                    <SelectItem value="in-progress"><span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-violet-500" />In Progress</span></SelectItem>
                    <SelectItem value="completed"><span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />Completed</span></SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-foreground">Project</Label>
                <Select value={form.projectId} onValueChange={v => setForm({ ...form, projectId: v })}>
                  <SelectTrigger className="h-11 rounded-xl border-border bg-background focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="none">None</SelectItem>
                    {wProjects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {!isQuick && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-foreground flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-muted-foreground" />Deadline</Label>
                <Input
                  type="date"
                  value={form.deadline}
                  onChange={e => setForm({ ...form, deadline: e.target.value })}
                  className="h-11 rounded-xl border-border bg-background px-4 text-sm focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:border-primary transition-all"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-foreground">Project</Label>
                <Select value={form.projectId} onValueChange={v => setForm({ ...form, projectId: v })}>
                  <SelectTrigger className="h-11 rounded-xl border-border bg-background focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="none">None</SelectItem>
                    {wProjects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {isQuick && (
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-foreground flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-muted-foreground" />Deadline</Label>
              <Input
                type="date"
                value={form.deadline}
                onChange={e => setForm({ ...form, deadline: e.target.value })}
                className="h-11 rounded-xl border-border bg-background px-4 text-sm focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:border-primary transition-all"
              />
            </div>
          )}

          {!isQuick && wTasks.filter(t => t.id !== editId).length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-foreground flex items-center gap-1.5"><Lock className="w-3.5 h-3.5 text-muted-foreground" />Depends on</Label>
              <div className="space-y-1 mt-1 max-h-32 overflow-y-auto rounded-xl border border-border bg-background p-2">
                {wTasks.filter(t => t.id !== editId).map(t => {
                  const checked = form.dependsOn.includes(t.id);
                  return (
                    <label key={t.id} className={`flex items-center gap-3 text-sm py-2 px-3 rounded-lg cursor-pointer transition-all duration-150 ${checked ? 'bg-primary/8 ring-1 ring-primary/20' : 'hover:bg-accent/50'}`}>
                      <span className={`relative flex items-center justify-center w-5 h-5 rounded-md border-2 transition-all duration-200 flex-shrink-0 ${checked ? 'bg-primary border-primary shadow-sm' : 'border-muted-foreground/30 bg-background hover:border-primary/50'}`}>
                        <input type="checkbox" checked={checked} onChange={e => {
                          setForm(f => ({ ...f, dependsOn: e.target.checked ? [...f.dependsOn, t.id] : f.dependsOn.filter(d => d !== t.id) }));
                        }} className="sr-only" />
                        {checked && <Check className="w-3 h-3 text-primary-foreground" strokeWidth={3} />}
                      </span>
                      <span className={`truncate transition-colors duration-150 ${checked ? 'text-foreground font-medium' : 'text-foreground/70'}`}>{t.title}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border bg-accent/20 flex justify-end gap-3">
          {isQuick && !editId && <Button variant="outline" size="sm" onClick={() => save(true)}>Save & Add Another</Button>}
          <Button variant="outline" onClick={onClose} className="rounded-xl px-5 h-10 border-border text-muted-foreground hover:bg-accent">
            Cancel
          </Button>
          <Button
            onClick={() => save()}
            disabled={!form.title.trim()}
            className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground rounded-xl px-6 h-10 font-semibold shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {editId ? 'Save Changes' : isQuick ? 'Save Task' : 'Create Task'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
