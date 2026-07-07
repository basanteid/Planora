import React, { memo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Check, Edit2, Trash2, Calendar, Lock } from 'lucide-react';
import { format, isBefore, addDays } from 'date-fns';
import type { Task } from '@/types';
import { PRIORITY_COLORS, STATUS_COLORS } from '@/lib/utils';
import { useStore } from '@/store/useStore';

interface TaskCardProps {
  task: Task;
  project?: { name: string };
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
  onClick: () => void;
}

export const TaskCard = memo(function TaskCard({
  task, project, onEdit, onDelete, onToggle, onClick
}: TaskCardProps) {
  const { tasks } = useStore();
  const isOverdue = task.status !== 'completed' && task.deadline && isBefore(new Date(task.deadline), new Date());
  const isUpcoming = task.status !== 'completed' && task.deadline && isBefore(new Date(task.deadline), addDays(new Date(), 3)) && !isOverdue;

  // Blocked = has unfinished dependencies
  const blockingTasks = (task.dependsOn || []).length > 0
    ? (task.dependsOn || []).map(id => tasks.find(t => t.id === id)).filter(t => t && t.status !== 'completed')
    : [];
  const isBlocked = task.status !== 'completed' && blockingTasks.length > 0;

  const priorityStyle = PRIORITY_COLORS[task.priority];
  const statusStyle = STATUS_COLORS[task.status];

  return (
    <div className={`relative flex items-center gap-4 px-5 py-3.5 transition-all duration-300 hover:bg-white/90 hover:shadow-[0_4px_20px_rgba(0,0,0,0.03)] cursor-pointer group border-l-4 ${
      isOverdue ? 'border-l-red-500 bg-red-50/10' : isBlocked ? 'border-l-gray-400 bg-gray-50/50' : 'border-l-transparent'
    } ${task.status === 'completed' || isBlocked ? 'opacity-70' : ''}`} onClick={onClick}>
      
      {/* Glow on hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-violet-500/0 via-violet-500/0 to-violet-500/0 group-hover:from-violet-500/5 group-hover:to-transparent pointer-events-none transition-all duration-500" />

      <button onClick={e => { e.stopPropagation(); onToggle(); }}
        className={`relative z-10 w-6 h-6 rounded-full border-[2px] flex items-center justify-center flex-shrink-0 transition-all duration-300 shadow-sm hover:scale-110 ${
          task.status === 'completed' 
            ? 'bg-violet-600 border-violet-600 shadow-violet-600/30' 
            : 'border-gray-300 bg-white hover:border-violet-500 hover:shadow-violet-500/20'
          }`}>
        {task.status === 'completed' && <Check className="w-3.5 h-3.5 text-white" />}
      </button>

      <div className="flex-1 min-w-0 flex flex-col justify-center relative z-10">
        <div className="flex items-center gap-2">
          <span className={`text-[15px] font-black truncate transition-colors duration-300 ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900 group-hover:text-violet-700'}`}>{task.title}</span>
          {isBlocked && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex items-center gap-1 bg-gray-100/80 backdrop-blur-sm text-gray-500 border border-gray-200 rounded-full px-2 py-0.5 text-[10px] font-bold cursor-default shrink-0">
                  <Lock className="w-3 h-3" /> Blocked
                </span>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[200px] p-3 rounded-2xl border-white/80 bg-white/95 backdrop-blur-xl shadow-xl">
                <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider mb-2">Blocked by</p>
                {blockingTasks.map(bt => bt && (
                  <p key={bt.id} className="text-[13px] font-bold text-gray-800 truncate mb-1">• {bt.title}</p>
                ))}
              </TooltipContent>
            </Tooltip>
          )}
        </div>
        {project && (
          <div className="flex items-center gap-2 mt-0.5 sm:hidden">
            <span className="text-[11px] font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-md truncate max-w-[120px]">{project.name}</span>
          </div>
        )}
      </div>

      <div className="hidden sm:flex w-32 relative z-10">
        {project && <Badge className="text-[11px] px-2.5 py-0.5 font-bold truncate max-w-full border-violet-100 text-violet-700 bg-violet-50 shadow-sm">{project.name}</Badge>}
      </div>

      <Badge className={`relative z-10 text-[10px] px-2.5 py-1 font-black uppercase tracking-wider border-0 shadow-sm ${priorityStyle.bg}`}>{task.priority}</Badge>
      
      <div className="w-24 text-right hidden md:flex items-center justify-end relative z-10">
        {task.deadline && (
          <span className={`inline-flex items-center gap-1.5 text-[12px] font-bold ${isOverdue ? 'text-red-600 bg-red-50 px-2 py-1 rounded-lg' : isUpcoming ? 'text-orange-600 bg-orange-50 px-2 py-1 rounded-lg' : 'text-gray-500'}`}>
            <Calendar className="w-3.5 h-3.5" />{format(new Date(task.deadline), 'MMM d')}
          </span>
        )}
      </div>

      <Badge className={`relative z-10 text-[10px] px-2.5 py-1 hidden lg:inline-flex font-black uppercase tracking-wider border-0 shadow-sm ${statusStyle.bg}`}>
        {task.status === 'in-progress' ? 'In Progress' : task.status === 'completed' ? 'Done' : 'To Do'}
      </Badge>

      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 relative z-10">
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-200" onClick={e => { e.stopPropagation(); onEdit(); }}><Edit2 className="w-4 h-4 text-gray-500" /></Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl hover:bg-red-50 hover:shadow-sm border border-transparent hover:border-red-100" onClick={e => { e.stopPropagation(); onDelete(); }}><Trash2 className="w-4 h-4 text-red-500" /></Button>
      </div>
    </div>
  );
});
