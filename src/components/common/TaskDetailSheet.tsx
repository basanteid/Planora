import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Send, MessageSquare, Trash2, Calendar, Folder, Zap, Target, Leaf, CheckCircle2 } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import type { Task } from '@/types';
import { PRIORITY_COLORS, STATUS_COLORS } from '@/lib/utils';

interface TaskDetailSheetProps {
  taskId: string | null;
  onClose: () => void;
  isMobile: boolean;
}

export function TaskDetailSheet({ taskId, onClose, isMobile }: TaskDetailSheetProps) {
  const { tasks, projects, comments, currentUser, updateTask, deleteComment, addComment } = useStore();
  const [commentText, setCommentText] = useState('');

  const task = taskId ? tasks.find(t => t.id === taskId) : null;
  const taskComments = taskId ? comments.filter(c => c.taskId === taskId).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) : [];
  const project = task ? projects.find(p => p.id === task.projectId) : null;

  const submitComment = () => {
    if (!commentText.trim() || !taskId || !currentUser) return;
    addComment({ taskId, userId: currentUser.id, userName: currentUser.name, text: commentText });
    setCommentText('');
  };

  if (!task) return null;

  const priorityIcon = task.priority === 'high' ? <Zap className="w-4 h-4" /> : task.priority === 'medium' ? <Target className="w-4 h-4" /> : <Leaf className="w-4 h-4" />;
  const priorityGradient = task.priority === 'high'
    ? 'from-red-500 to-rose-600'
    : task.priority === 'medium'
    ? 'from-amber-500 to-orange-500'
    : 'from-emerald-500 to-green-500';

  const statusMeta: Record<string, { label: string; color: string; bg: string }> = {
    'todo': { label: 'To Do', color: 'text-violet-700', bg: 'bg-violet-100' },
    'in-progress': { label: 'In Progress', color: 'text-amber-700', bg: 'bg-amber-100' },
    'completed': { label: 'Completed', color: 'text-emerald-700', bg: 'bg-emerald-100' },
  };

  return (
    <Sheet open={!!taskId} onOpenChange={v => !v && onClose()}>
      <SheetContent
        side="right"
        className={`${isMobile ? 'w-full' : 'w-[420px] sm:max-w-[420px]'} overflow-y-auto p-0 bg-white/80 backdrop-blur-2xl border-l border-white/60 shadow-[-20px_0_60px_rgba(0,0,0,0.05)]`}
      >
        <div className="flex flex-col h-full">
          {/* ── Gradient Header ─────────────────────── */}
          <div className={`relative overflow-hidden bg-gradient-to-br ${priorityGradient} p-7 flex-shrink-0`}>
            {/* Ambient Glow */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/20 blur-[60px] rounded-full -translate-y-1/4 translate-x-1/4" />
            {/* Priority watermark */}
            <div className="absolute bottom-0 right-0 opacity-[0.07] -mb-4 -mr-4">
              {task.priority === 'high' ? <Zap className="w-40 h-40 text-white fill-current" /> : task.priority === 'medium' ? <Target className="w-40 h-40 text-white fill-current" /> : <Leaf className="w-40 h-40 text-white fill-current" />}
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[12px] font-black uppercase tracking-wider border border-white/20">
                  {priorityIcon} {task.priority} Priority
                </span>
                <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[12px] font-black uppercase tracking-wider ${statusMeta[task.status]?.bg || 'bg-white/20'} ${statusMeta[task.status]?.color || 'text-white'}`}>
                  {statusMeta[task.status]?.label || task.status}
                </span>
              </div>
              <SheetTitle className="text-white text-[20px] font-black tracking-tight leading-tight pr-8">
                {task.title}
              </SheetTitle>
              {project && (
                <div className="flex items-center gap-2 mt-3">
                  <Folder className="w-4 h-4 text-white/60" />
                  <span className="text-white/80 text-[13px] font-bold">{project.name}</span>
                </div>
              )}
            </div>
          </div>

          {/* ── Panel Body ──────────────────────────── */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 sidebar-scroll">
            
            {/* Status Selector */}
            <div className="bg-white/60 backdrop-blur-xl rounded-[20px] border border-white/80 p-4 space-y-3 shadow-sm">
              <Label className="text-[11px] font-black text-gray-500 uppercase tracking-widest">Change Status</Label>
              <div className="grid grid-cols-3 gap-2">
                {(['todo', 'in-progress', 'completed'] as const).map(s => {
                  const isActive = task.status === s;
                  const meta = statusMeta[s];
                  return (
                    <button key={s} onClick={() => updateTask(task.id, { status: s })}
                      className={`flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl font-bold text-[12px] transition-all duration-300 border-2 ${
                        isActive
                          ? `${meta.bg} ${meta.color} border-transparent shadow-md scale-105`
                          : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200 hover:bg-gray-50'
                      }`}>
                      {s === 'completed' && <CheckCircle2 className="w-4 h-4" />}
                      {s === 'in-progress' && <div className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />}
                      {s === 'todo' && <div className="w-4 h-4 rounded-full border-2 border-current" />}
                      <span className="leading-tight">{meta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Priority Selector */}
            <div className="bg-white/60 backdrop-blur-xl rounded-[20px] border border-white/80 p-4 space-y-3 shadow-sm">
              <Label className="text-[11px] font-black text-gray-500 uppercase tracking-widest">Change Priority</Label>
              <div className="grid grid-cols-3 gap-2">
                {(['low', 'medium', 'high'] as const).map(p => {
                  const style = PRIORITY_COLORS[p];
                  const isActive = task.priority === p;
                  const pGradient = p === 'high' ? 'from-red-500 to-rose-600' : p === 'medium' ? 'from-amber-500 to-orange-500' : 'from-emerald-500 to-green-500';
                  return (
                    <button key={p} onClick={() => updateTask(task.id, { priority: p })}
                      className={`flex items-center justify-center gap-1.5 py-3 rounded-2xl text-[13px] font-black transition-all duration-300 ${
                        isActive
                          ? `bg-gradient-to-r ${pGradient} text-white shadow-lg scale-105 border-transparent`
                          : `${style.bg} border border-transparent`
                      }`}>
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Deadline */}
            <div className="bg-white/60 backdrop-blur-xl rounded-[20px] border border-white/80 p-4 space-y-3 shadow-sm">
              <Label className="text-[11px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" /> Deadline
              </Label>
              <Input
                type="date"
                value={task.deadline || ''}
                onChange={e => updateTask(task.id, { deadline: e.target.value })}
                className="h-12 rounded-2xl border-gray-200 bg-white/80 text-[14px] font-bold text-gray-800 focus:ring-violet-400/30 shadow-sm"
              />
              {task.deadline && (
                <p className="text-[12px] font-bold text-gray-400 ml-1">
                  📅 {format(new Date(task.deadline), 'MMMM d, yyyy')}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="bg-white/60 backdrop-blur-xl rounded-[20px] border border-white/80 p-4 space-y-3 shadow-sm">
              <Label className="text-[11px] font-black text-gray-500 uppercase tracking-widest">Description</Label>
              <Textarea
                value={task.description || ''}
                onChange={e => updateTask(task.id, { description: e.target.value })}
                className="min-h-[100px] rounded-2xl border-gray-200 bg-white/80 text-[14px] font-medium text-gray-700 focus:ring-violet-400/30 shadow-sm resize-none"
                placeholder="Add a description or note for this task..."
              />
            </div>

            {/* Dependencies */}
            {(task.dependsOn || []).length > 0 && (
              <div className="bg-white/60 backdrop-blur-xl rounded-[20px] border border-white/80 p-4 space-y-3 shadow-sm">
                <Label className="text-[11px] font-black text-gray-500 uppercase tracking-widest">🔒 Blocked By</Label>
                <div className="space-y-2">
                  {(task.dependsOn || []).map(depId => {
                    const depTask = tasks.find(t => t.id === depId);
                    if (!depTask) return null;
                    return (
                      <div key={depId} className="flex items-center justify-between p-3 rounded-2xl bg-white border border-gray-100 shadow-sm">
                        <span className="text-[13px] font-bold truncate flex-1 text-gray-800">{depTask.title}</span>
                        <Badge className={`text-[10px] ml-2 font-black px-2.5 py-1 border-0 shadow-sm ${STATUS_COLORS[depTask.status].bg}`}>
                          {depTask.status}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Comments Section */}
            <div className="bg-white/60 backdrop-blur-xl rounded-[20px] border border-white/80 p-4 space-y-4 shadow-sm">
              <Label className="text-[11px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5" /> Comments
                <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 font-black text-[10px]">{taskComments.length}</span>
              </Label>

              <div className="space-y-4">
                {taskComments.map(c => (
                  <div key={c.id} className="flex gap-3 group">
                    <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white flex items-center justify-center text-[11px] font-black flex-shrink-0 shadow-md shadow-violet-500/20">
                      {c.userName.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2 mb-1.5">
                        <span className="text-[13px] font-black text-gray-900">{c.userName}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                          {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <div className="bg-white/70 rounded-2xl rounded-tl-none border border-gray-100 px-4 py-2.5 shadow-sm">
                        <p className="text-[14px] font-medium text-gray-700 break-words leading-relaxed">{c.text}</p>
                      </div>
                    </div>
                    {c.userId === currentUser?.id && (
                      <button onClick={() => deleteComment(c.id)} className="opacity-0 group-hover:opacity-100 p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all mt-8">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
                {taskComments.length === 0 && (
                  <div className="text-center py-6">
                    <MessageSquare className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-[13px] font-bold text-gray-400">No comments yet</p>
                    <p className="text-[12px] text-gray-400 mt-0.5">Start the conversation!</p>
                  </div>
                )}
              </div>

              {/* Comment Input */}
              <div className="flex gap-2 pt-2 border-t border-gray-100">
                <Input
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && submitComment()}
                  placeholder="Write a comment..."
                  className="h-11 rounded-2xl border-gray-200 bg-white/80 text-[14px] font-medium focus:ring-violet-400/30 shadow-sm transition-all flex-1"
                />
                <Button
                  size="icon"
                  className="h-11 w-11 bg-violet-600 hover:bg-violet-700 text-white flex-shrink-0 rounded-2xl shadow-lg shadow-violet-600/20 hover:scale-105 transition-all"
                  onClick={submitComment}
                  disabled={!commentText.trim()}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
