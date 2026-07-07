import React, { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Calendar } from 'lucide-react';

interface AppointmentModalProps {
  open: boolean;
  onClose: () => void;
  editId?: string | null;
}

export function AppointmentModal({ open, onClose, editId }: AppointmentModalProps) {
  const { addAppointment, updateAppointment, appointments, currentWorkspaceId } = useStore();
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [type, setType] = useState<string>('Meeting');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');

  useEffect(() => {
    if (open) {
      if (editId) {
        const a = appointments.find(x => x.id === editId);
        if (a) {
          setTitle(a.title);
          setType(a.type);
          setDate(a.date);
          setStartTime(a.startTime);
        }
      } else {
        setTitle('');
        setType('Meeting');
        setDate('');
        setStartTime('09:00');
      }
    }
  }, [open, editId, appointments]);

  const save = (another = false) => {
    if (!title.trim() || !date || !currentWorkspaceId) return;

    const appointmentData = {
      title: title.trim(),
      type: type as any,
      date,
      startTime,
      endTime: '',
      location: '',
      description: '',
      workspaceId: currentWorkspaceId,
      reminder: 'none' as const,
      recurrence: 'none' as const,
      color: '#8B5CF6'
    };

    if (editId) {
      updateAppointment(editId, appointmentData);
      toast({ title: '📅 Appointment updated', description: title.trim() });
    } else {
      addAppointment(appointmentData);
      toast({ title: '📅 Appointment created', description: title.trim() });
    }

    if (another && !editId) {
      setTitle(''); setDate(''); setStartTime('09:00'); setType('Meeting');
    } else {
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent aria-describedby={undefined} className="sm:max-w-md">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Calendar className="w-5 h-5 text-violet-500" /> {editId ? 'Edit Appointment' : 'Quick Appointment'}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Title</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Appointment title" autoFocus /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><Label>Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['Meeting', 'Course', 'Lecture', 'Session', 'Call', 'Interview', 'Personal', 'Other'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Date</Label><Input type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
            <div><Label>Start Time</Label><Input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} /></div>
          </div>
        </div>
        <DialogFooter className="gap-2">
          {!editId && <Button variant="outline" size="sm" onClick={() => save(true)}>Save & Add Another</Button>}
          <Button size="sm" onClick={() => save()}>{editId ? 'Save Changes' : 'Save Appointment'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
