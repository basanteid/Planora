import React, { useState, memo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Plus, Trash2, Edit2, GripVertical, Check, Calendar, MoreVertical, ArrowRight, Lock, Zap, Target, Leaf } from 'lucide-react';
import { format, isBefore, addDays } from 'date-fns';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '@/types';
import { PRIORITY_COLORS } from '@/lib/utils';
import { useStore } from '@/store/useStore';

interface KanbanCardProps {
  task: Task;
  project?: { name: string };
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
  onMove: (status: Task['status']) => void;
  onClick: () => void;
  isMobile: boolean;
}

export const KanbanCard = memo(function KanbanCard({
  task, project, onEdit, onDelete, onToggle, onMove, onClick, isMobile,
}: KanbanCardProps) {
  const { tasks } = useStore();
  const isOverdue = task.status !== 'completed' && task.deadline && isBefore(new Date(task.deadline), new Date());
  const isUpcoming = task.status !== 'completed' && task.deadline && isBefore(new Date(task.deadline), addDays(new Date(), 3)) && !isOverdue;
  const [moveSheetOpen, setMoveSheetOpen] = useState(false);

  const blockingTasks = (task.dependsOn || []).length > 0
    ? (task.dependsOn || []).map(id => tasks.find(t => t.id === id)).filter(t => t && t.status !== 'completed')
    : [];
  const isBlocked = task.status !== 'completed' && blockingTasks.length > 0;

  // Custom powerful visual styles based on priority
  const bgGlow = task.priority === 'high' ? 'bg-red-500/20' : task.priority === 'medium' ? 'bg-orange-500/20' : 'bg-emerald-500/20';
  const watermarkColor = task.priority === 'high' ? 'text-red-500/5' : task.priority === 'medium' ? 'text-orange-500/5' : 'text-emerald-500/5';
  const badgeStyle = task.priority === 'high' 
    ? 'bg-red-500 text-white shadow-[0_4px_10px_rgba(239,68,68,0.3)]' 
    : task.priority === 'medium' 
    ? 'bg-orange-500 text-white shadow-[0_4px_10px_rgba(249,115,22,0.3)]' 
    : 'bg-emerald-500 text-white shadow-[0_4px_10px_rgba(16,185,129,0.3)]';

  return (
    <>
      <div
        onClick={onClick}
        className={`group relative bg-white/60 backdrop-blur-xl border border-white/80 rounded-[24px] p-5 transition-all duration-500 hover:shadow-[0_20px_40px_rgb(0,0,0,0.06)] hover:-translate-y-1.5 cursor-pointer overflow-hidden ${
          task.status === 'completed' ? 'opacity-60 grayscale-[30%]' : isBlocked ? 'opacity-90' : ''
        }`}
        style={{
          boxShadow: isBlocked ? '0 4px 15px rgba(0,0,0,0.03)' : '0 8px 25px rgba(0,0,0,0.04)',
          width: '100%',
        }}
      >
        {/* Animated Background Orb */}
        <div className={`absolute -top-12 -right-12 w-40 h-40 rounded-full blur-[40px] transition-transform duration-700 ease-out group-hover:scale-150 group-hover:opacity-80 opacity-60 ${bgGlow}`} />
        
        {/* Massive Watermark Icon */}
        <div className={`absolute -bottom-6 -right-4 transition-all duration-700 ease-out group-hover:-rotate-12 group-hover:scale-110 ${watermarkColor}`}>
          {task.priority === 'high' ? <Zap className="w-32 h-32 fill-current" /> : task.priority === 'medium' ? <Target className="w-32 h-32 fill-current" /> : <Leaf className="w-32 h-32 fill-current" />}
        </div>

        <div className="relative z-10 flex flex-col h-full">
          {/* Top row: priority + project + actions */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase transition-transform group-hover:scale-105 ${badgeStyle}`}>
                {task.priority}
              </div>
              {project && (
                <div className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/80 text-gray-600 border border-gray-100 shadow-sm backdrop-blur-sm">
                  {project.name}
                </div>
              )}
              {isBlocked && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex items-center gap-1 bg-gray-900 text-white rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-default shadow-md shadow-gray-900/20">
                      <Lock className="w-3 h-3" /> Blocked
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-[180px] bg-gray-900 text-white border-gray-800">
                    <p className="text-xs font-semibold mb-1 text-gray-300">Blocked by:</p>
                    {blockingTasks.map(bt => bt && (
                      <p key={bt.id} className="text-xs truncate text-white">• {bt.title}</p>
                    ))}
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
            
            {/* Actions Menu */}
            <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
              {isMobile ? (
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-white/80 shadow-sm hover:bg-violet-50 hover:text-violet-600 backdrop-blur-md" onClick={e => { e.stopPropagation(); setMoveSheetOpen(true); }}>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-white/80 shadow-sm hover:bg-white hover:shadow-md text-gray-600 backdrop-blur-md transition-all" onClick={e => e.stopPropagation()}>
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-[160px] p-1.5 rounded-2xl shadow-xl border-gray-100/50 bg-white/95 backdrop-blur-xl">
                    <DropdownMenuItem className="rounded-xl text-[13px] font-medium py-2 cursor-pointer hover:bg-gray-50" onClick={e => { e.stopPropagation(); onEdit(); }}><Edit2 className="w-4 h-4 mr-2 text-gray-500" />Edit Task</DropdownMenuItem>
                    {task.status !== 'todo' && <DropdownMenuItem className="rounded-xl text-[13px] font-medium py-2 cursor-pointer hover:bg-gray-50" onClick={e => { e.stopPropagation(); onMove('todo'); }}>Move to Todo</DropdownMenuItem>}
                    {task.status !== 'in-progress' && <DropdownMenuItem className="rounded-xl text-[13px] font-medium py-2 cursor-pointer hover:bg-gray-50" onClick={e => { e.stopPropagation(); onMove('in-progress'); }}>Move to In Progress</DropdownMenuItem>}
                    {task.status !== 'completed' && <DropdownMenuItem className="rounded-xl text-[13px] font-medium py-2 cursor-pointer hover:bg-gray-50" onClick={e => { e.stopPropagation(); onMove('completed'); }}>Move to Completed</DropdownMenuItem>}
                    <DropdownMenuItem className="rounded-xl text-[13px] font-medium py-2 cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-700 mt-1" onClick={e => { e.stopPropagation(); onDelete(); }}><Trash2 className="w-4 h-4 mr-2" />Delete Task</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>

          {/* Title */}
          <h4 className={`text-[17px] font-bold tracking-tight leading-snug mb-2 transition-colors duration-300 ${
            task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900 group-hover:text-black'
          }`}>
            {task.title}
          </h4>

          {/* Description */}
          {task.description && (
            <p className={`text-[13px] font-medium leading-relaxed line-clamp-2 mb-6 transition-colors duration-300 ${
              task.status === 'completed' ? 'text-gray-400' : 'text-gray-500 group-hover:text-gray-600'
            }`}>
              {task.description}
            </p>
          )}

          {/* Bottom Row */}
          <div className="flex items-center justify-between pt-4 mt-auto border-t border-gray-900/5">
            <div className="flex items-center gap-2">
              {task.deadline && (
                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold tracking-wide transition-colors ${
                  isOverdue ? 'bg-red-100/80 text-red-700' : isUpcoming ? 'bg-orange-100/80 text-orange-700' : 'bg-gray-100/80 text-gray-600'
                }`}>
                  <Calendar className="w-3.5 h-3.5" />
                  {format(new Date(task.deadline), 'MMM d, yyyy')}
                </div>
              )}
            </div>
            
            {/* Interactive Checkbox */}
            <button
              onClick={e => { e.stopPropagation(); onToggle(); }}
              className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 transform group-hover:scale-110 group-hover:rotate-12 ${
                task.status === 'completed' 
                  ? 'bg-gray-900 text-white shadow-[0_4px_15px_rgba(0,0,0,0.2)]' 
                  : 'bg-white text-gray-400 border-2 border-gray-200 hover:border-gray-900 hover:text-gray-900 shadow-sm'
              }`}
            >
              <Check className={`w-4 h-4 transition-all duration-500 ${
                task.status === 'completed' ? 'opacity-100 scale-100' : 'opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-75'
              }`} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Move Sheet */}
      <Sheet open={moveSheetOpen} onOpenChange={setMoveSheetOpen}>
        <SheetContent side="bottom" className="rounded-t-[32px] border-t-0 shadow-[0_-20px_60px_rgba(0,0,0,0.15)] p-6">
          <SheetHeader className="pb-6 border-b border-gray-100/50">
            <SheetTitle className="text-center font-bold text-xl text-gray-900 tracking-tight">Move Task</SheetTitle>
          </SheetHeader>
          <div className="grid grid-cols-3 gap-4 pt-6">
            {task.status !== 'todo' && (
              <Button variant="outline" className="flex-col h-auto py-6 gap-3 border-gray-200 hover:border-gray-900 hover:bg-gray-50 rounded-[20px] transition-all group/btn" onClick={() => { onMove('todo'); setMoveSheetOpen(false); }}>
                <div className="w-6 h-6 rounded-full border-2 border-gray-300 group-hover/btn:border-gray-900 transition-colors" /> 
                <span className="text-[13px] font-bold text-gray-700">Todo</span>
              </Button>
            )}
            {task.status !== 'in-progress' && (
              <Button variant="outline" className="flex-col h-auto py-6 gap-3 border-gray-200 hover:border-violet-600 hover:bg-violet-50 rounded-[20px] transition-all group/btn" onClick={() => { onMove('in-progress'); setMoveSheetOpen(false); }}>
                <div className="w-6 h-6 rounded-full border-2 border-violet-500 border-t-transparent animate-spin-slow" /> 
                <span className="text-[13px] font-bold text-gray-700">In Progress</span>
              </Button>
            )}
            {task.status !== 'completed' && (
              <Button variant="outline" className="flex-col h-auto py-6 gap-3 border-gray-200 hover:border-emerald-500 hover:bg-emerald-50 rounded-[20px] transition-all group/btn" onClick={() => { onMove('completed'); setMoveSheetOpen(false); }}>
                <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover/btn:scale-110 transition-transform">
                  <Check className="w-3 h-3 text-white" />
                </div> 
                <span className="text-[13px] font-bold text-gray-700">Completed</span>
              </Button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
});

export const SortableKanbanCard = memo(function SortableKanbanCard(props: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props.task.id });

  // During drag, we don't apply the transform to the original item to avoid layout shifts.
  // The original item is hidden (opacity: 0) while the DragOverlay handles the visual movement.
  const style: React.CSSProperties = {
    transform: isDragging ? undefined : CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1, // Using 0.3 instead of 0 helps dnd-kit keep track and feels more 'physical'
    visibility: isDragging ? 'hidden' : 'visible', // Hide completely but keep space
    willChange: 'transform',
    cursor: isDragging ? 'grabbing' : 'grab',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="kanban-card outline-none"
    >
      <KanbanCard {...props} />
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.task.id === nextProps.task.id &&
    prevProps.task.status === nextProps.task.status &&
    prevProps.task.title === nextProps.task.title &&
    prevProps.task.priority === nextProps.task.priority &&
    prevProps.task.deadline === nextProps.task.deadline
  );
});

