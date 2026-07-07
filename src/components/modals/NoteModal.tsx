import React, { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { StickyNote } from 'lucide-react';

interface NoteModalProps {
  open: boolean;
  onClose: () => void;
  editId?: string | null;
}

export function NoteModal({ open, onClose, editId }: NoteModalProps) {
  const { addNote, updateNote, notes, projects, currentWorkspaceId } = useStore();
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [projectId, setProjectId] = useState('');

  const wsProjects = projects.filter(p => p.workspaceId === currentWorkspaceId);

  useEffect(() => {
    if (open) {
      if (editId) {
        const n = notes.find(x => x.id === editId);
        if (n) {
          setTitle(n.title);
          setContent(n.content);
          setProjectId(n.projectId || 'none');
        }
      } else {
        setTitle('');
        setContent('');
        setProjectId('none');
      }
    }
  }, [open, editId, notes]);

  const save = (another = false) => {
    if (!title.trim() || !currentWorkspaceId) return;

    const noteData = {
      title: title.trim(),
      content,
      workspaceId: currentWorkspaceId,
      projectId: projectId === 'none' ? undefined : projectId,
      tags: []
    };

    if (editId) {
      updateNote(editId, noteData);
      toast({ title: '📝 Note updated', description: title.trim() });
    } else {
      addNote(noteData);
      toast({ title: '📝 Note created', description: title.trim() });
    }

    if (another && !editId) {
      setTitle(''); setContent(''); setProjectId('none');
    } else {
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent aria-describedby={undefined} className="sm:max-w-md">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><StickyNote className="w-5 h-5 text-purple-500" /> {editId ? 'Edit Note' : 'Quick Note'}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Title</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Note title" autoFocus /></div>
          <div><Label>Content</Label><textarea className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[80px]" value={content} onChange={e => setContent(e.target.value)} placeholder="Write something..." /></div>
          <div><Label>Project</Label>
            <Select value={projectId} onValueChange={setProjectId}>
              <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {wsProjects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter className="gap-2">
          {!editId && <Button variant="outline" size="sm" onClick={() => save(true)}>Save & Add Another</Button>}
          <Button size="sm" onClick={() => save()}>{editId ? 'Save Changes' : 'Save Note'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
