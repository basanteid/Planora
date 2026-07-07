import React, { useState, memo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Check, X } from 'lucide-react';
import type { Task } from '@/types';
import { SortableKanbanCard } from './KanbanCard';

const colStyles = {
  'col-todo': { 
    bg: 'bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl', 
    border: 'border-white/80 dark:border-slate-700/50', 
    header: 'bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl',
    dot: 'bg-violet-500 shadow-violet-500/50', 
    badge: 'bg-violet-100 text-violet-700 shadow-sm', 
    accent: '#8B5CF6' 
  },
  'col-in-progress': { 
    bg: 'bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl', 
    border: 'border-white/80 dark:border-slate-700/50',
    header: 'bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl',
    dot: 'bg-amber-500 shadow-amber-500/50', 
    badge: 'bg-amber-100 text-amber-700 shadow-sm', 
    accent: '#F59E0B' 
  },
  'col-completed': { 
    bg: 'bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl', 
    border: 'border-white/80 dark:border-slate-700/50',
    header: 'bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl',
    dot: 'bg-emerald-500 shadow-emerald-500/50', 
    badge: 'bg-emerald-100 text-emerald-700 shadow-sm', 
    accent: '#10B981' 
  },
};

interface KanbanColumnProps {
  id: string;
  title: string;
  tasks: Task[];
  projects: Array<{ id: string; name: string }>;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  isDragActive: boolean;
  onMove: (taskId: string, status: Task['status']) => void;
  onQuickAdd: (status: Task['status']) => void;
  onCardClick: (id: string) => void;
  isMobile: boolean;
  emptyImage: string;
  emptyText: string;
}

export const KanbanColumn = memo(function KanbanColumn({
  id, title, tasks, projects, onEdit, onDelete, onToggle, isDragActive, onMove, onQuickAdd, onCardClick, isMobile, emptyImage, emptyText
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const cs = colStyles[id as keyof typeof colStyles] || colStyles['col-todo'];
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddTitle, setQuickAddTitle] = useState('');

  const handleQuickAdd = () => {
    if (quickAddTitle.trim()) {
      onQuickAdd(id.replace('col-', '') as Task['status']);
      setQuickAddTitle('');
      setQuickAddOpen(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-[32px] transition-all duration-300 overflow-hidden relative group ${cs.bg} border ${isOver ? 'border-2 border-dashed border-violet-400 scale-[1.02]' : cs.border} shadow-[0_8px_30px_rgba(0,0,0,0.03)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.06)]`}
      style={{
        minHeight: isMobile ? 400 : 0,
        flex: '1 1 0',
        minWidth: 0,
      }}
    >
      {/* Subtle Glow Behind Column */}
      <div className={`absolute top-0 left-0 w-full h-32 opacity-[0.15] blur-[50px] pointer-events-none transition-all duration-500 ${isOver ? 'opacity-40 scale-110' : 'group-hover:opacity-30'}`} style={{ backgroundColor: cs.accent }} />

      {/* Header */}
      <div className={`px-6 py-5 flex items-center justify-between flex-shrink-0 relative z-10 border-b border-white/60 ${cs.header}`}>
        <div className="flex items-center gap-3">
          <div className={`w-3.5 h-3.5 rounded-full shadow-md ${cs.dot} ${isOver ? 'ring-4 ring-violet-200 animate-pulse scale-110' : ''}`} />
          <h3 className={`font-black tracking-tight text-[16px] ${isOver ? 'text-violet-700' : 'text-gray-900 dark:text-white'}`}>{title}</h3>
          <Badge className={`text-[11px] px-2.5 py-0.5 font-black border-0 ${cs.badge}`}>{tasks.length}</Badge>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl text-gray-500 hover:text-violet-700 hover:bg-white shadow-sm transition-all bg-white/50 border border-white/80" onClick={() => setQuickAddOpen(true)}>
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Quick Add */}
      {quickAddOpen && (
        <div className="p-4 bg-white/80 backdrop-blur-xl border-b border-white/60 flex-shrink-0 relative z-10">
          <Input placeholder="What needs to be done?" value={quickAddTitle} onChange={e => setQuickAddTitle(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleQuickAdd(); if (e.key === 'Escape') setQuickAddOpen(false); }}
            autoFocus className="mb-3 h-10 rounded-xl bg-white border-white/80 shadow-inner text-[14px] font-bold focus:ring-violet-400/30" />
          <div className="flex gap-2">
            <Button size="sm" className="h-9 px-4 bg-violet-600 hover:bg-violet-700 text-white rounded-xl shadow-md font-bold" onClick={handleQuickAdd}>Add Task</Button>
            <Button size="sm" variant="ghost" className="h-9 px-4 rounded-xl font-bold hover:bg-white border border-transparent hover:border-gray-200" onClick={() => setQuickAddOpen(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {/* Cards — scrollable */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 relative z-10 sidebar-scroll">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((t) => (
            <SortableKanbanCard 
              key={t.id} 
              task={t} 
              project={projects.find(p => p.id === t.projectId)}
              onEdit={() => onEdit(t.id)} 
              onDelete={() => onDelete(t.id)} 
              onToggle={() => onToggle(t.id)}
              onMove={s => onMove(t.id, s)} 
              onClick={() => onCardClick(t.id)} 
              isMobile={isMobile} 
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && !isOver && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 rounded-full bg-white/60 shadow-inner flex items-center justify-center mb-4">
              <img src={emptyImage} alt="" className="w-12 h-12 object-contain opacity-60 drop-shadow-sm" />
            </div>
            <p className="text-[14px] text-gray-500 font-bold max-w-[150px] leading-tight">{emptyText}</p>
          </div>
        )}
        
        {isOver && tasks.length === 0 && (
          <div className="flex items-center justify-center py-20">
            <div className="rounded-2xl border-2 border-dashed border-violet-400 bg-violet-50/80 backdrop-blur-sm px-10 py-6 text-[15px] text-violet-600 font-black tracking-tight animate-pulse shadow-inner">
              Drop here to move
            </div>
          </div>
        )}

        {!quickAddOpen && tasks.length > 0 && (
          <button onClick={() => setQuickAddOpen(true)}
            className="w-full rounded-2xl border-2 border-dashed border-gray-300/60 bg-white/30 backdrop-blur-sm py-3.5 text-[14px] font-bold text-gray-400 hover:border-violet-300 hover:text-violet-600 hover:bg-white/80 transition-all duration-300 flex items-center justify-center group/btn shadow-sm">
            <Plus className="w-4 h-4 mr-1.5 group-hover/btn:scale-110 transition-transform" /> Add Task
          </button>
        )}
      </div>
    </div>
  );
});
