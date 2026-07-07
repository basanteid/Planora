import React, { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { FolderKanban } from 'lucide-react';

interface ProjectModalProps {
  open: boolean;
  onClose: () => void;
  editId?: string | null;
}

export function ProjectModal({ open, onClose, editId }: ProjectModalProps) {
  const { addProject, updateProject, projects, currentWorkspaceId } = useStore();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    if (open) {
      if (editId) {
        const p = projects.find(x => x.id === editId);
        if (p) {
          setName(p.name);
          setDeadline(p.deadline);
        }
      } else {
        setName('');
        setDeadline('');
      }
    }
  }, [open, editId, projects]);

  const save = (another = false) => {
    if (!name.trim() || !currentWorkspaceId) return;
    
    const projectData = {
      name: name.trim(),
      description: '',
      workspaceId: currentWorkspaceId,
      deadline,
      status: 'active' as const
    };

    if (editId) {
      updateProject(editId, projectData);
      toast({ title: '📁 Project updated', description: name.trim() });
    } else {
      addProject(projectData);
      toast({ title: '📁 Project created', description: name.trim() });
    }

    if (another && !editId) {
      setName(''); setDeadline('');
    } else {
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent aria-describedby={undefined} className="sm:max-w-md">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><FolderKanban className="w-5 h-5 text-violet-500" /> {editId ? 'Edit Project' : 'Quick Project'}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Name</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="Project name" autoFocus /></div>
          <div><Label>Deadline</Label><Input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} /></div>
        </div>
        <DialogFooter className="gap-2">
          {!editId && <Button variant="outline" size="sm" onClick={() => save(true)}>Save & Add Another</Button>}
          <Button size="sm" onClick={() => save()}>{editId ? 'Save Changes' : 'Save Project'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
