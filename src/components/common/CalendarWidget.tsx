import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval,
  getDay, isToday, isSameMonth, isSameDay
} from 'date-fns';
import {
  ChevronLeft, ChevronRight, Plus, Calendar, CheckSquare,
  Flag, X, GripVertical, MapPin
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Task, Appointment, Milestone } from '@/types';
import emptyRoom from '@/assets/illustrations/empty-room.png';

/* ════════════════════════════════════════════════════
   Types
   ════════════════════════════════════════════════════ */

interface DayEvents {
  tasks: Task[];
  appointments: Appointment[];
  milestones: (Milestone & { projectName?: string })[];
}

interface CalendarWidgetProps {
  variant?: 'compact' | 'full';
  className?: string;
}

const priorityBadge: Record<string, string> = {
  high: 'bg-destructive/10 text-destructive border-destructive/20',
  medium: 'bg-orange-50 text-orange-600 border-orange-200',
  low: 'bg-emerald-50 text-emerald-600 border-emerald-200',
};

const typeBadgeColors: Record<string, string> = {
  Meeting: 'bg-[#EEF2FF] text-[#4F46E5]',
  Course: 'bg-[#F0FDF4] text-[#22C55E]',
  Lecture: 'bg-[#FFF7ED] text-[#F97316]',
  Session: 'bg-[#FAF5FF] text-[#7C3AED]',
  Call: 'bg-[#EFF6FF] text-[#3B82F6]',
  Interview: 'bg-[#FFF5F5] text-[#EF4444]',
  Personal: 'bg-[#FCE7F3] text-[#EC4899]',
  Other: 'bg-[#F8F9FC] text-[#6B7280]',
};

const DOT_COLORS = {
  appointment: '#8B5CF6',
  task: '#EF4444',
  milestone: '#F97316',
  assignment: '#10B981',
};

/* ════════════════════════════════════════════════════
   Hook — gather events for a date
   ════════════════════════════════════════════════════ */

function useCalendarEvents(wsId: string | null) {
  const { tasks, appointments, milestones, projects } = useStore();

  const getEventsForDate = useCallback((dateStr: string): DayEvents => {
    if (!wsId) return { tasks: [], appointments: [], milestones: [] };

    const wTasks = tasks.filter(
      t => t.workspaceId === wsId && t.deadline && format(new Date(t.deadline), 'yyyy-MM-dd') === dateStr
    );
    const wAppts = (appointments || []).filter(a => a.workspaceId === wsId && a.date === dateStr);
    const wProjects = projects.filter(p => p.workspaceId === wsId);
    const wMilestones = milestones
      .filter(m => {
        const proj = wProjects.find(p => p.id === m.projectId);
        return proj && m.deadline && format(new Date(m.deadline), 'yyyy-MM-dd') === dateStr;
      })
      .map(m => ({ ...m, projectName: wProjects.find(p => p.id === m.projectId)?.name }));
    return { tasks: wTasks, appointments: wAppts, milestones: wMilestones };
  }, [wsId, tasks, appointments, milestones, projects]);

  const getDotColors = useCallback((dateStr: string) => {
    if (!wsId) return [];
    const dots: { color: string; label: string }[] = [];
    const hasTasks = tasks.some(t => t.workspaceId === wsId && t.deadline && format(new Date(t.deadline), 'yyyy-MM-dd') === dateStr);
    const hasAppts = (appointments || []).some(a => a.workspaceId === wsId && a.date === dateStr);
    const wProjects = projects.filter(p => p.workspaceId === wsId);
    const hasMilestones = milestones.some(m => {
      const proj = wProjects.find(p => p.id === m.projectId);
      return proj && m.deadline && format(new Date(m.deadline), 'yyyy-MM-dd') === dateStr;
    });

    if (hasAppts) dots.push({ color: DOT_COLORS.appointment, label: 'Appointment' });
    if (hasTasks) dots.push({ color: DOT_COLORS.task, label: 'Task' });
    if (hasMilestones) dots.push({ color: DOT_COLORS.milestone, label: 'Milestone' });
    return dots;
  }, [wsId, tasks, appointments, milestones, projects]);

  const getUpcomingEvents = useCallback((count: number = 2) => {
    if (!wsId) return [];
    const today = format(new Date(), 'yyyy-MM-dd');
    const events: { color: string; title: string; time?: string; date: string }[] = [];

    (appointments || [])
      .filter(a => a.workspaceId === wsId && a.date >= today)
      .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
      .slice(0, count)
      .forEach(a => events.push({ color: a.color || DOT_COLORS.appointment, title: a.title, time: a.startTime, date: a.date }));

    if (events.length < count) {
      tasks
        .filter(t => t.workspaceId === wsId && t.deadline && t.deadline >= today && t.status !== 'completed')
        .sort((a, b) => a.deadline.localeCompare(b.deadline))
        .slice(0, count - events.length)
        .forEach(t => events.push({ color: DOT_COLORS.task, title: t.title, date: t.deadline }));
    }

    return events.slice(0, count);
  }, [wsId, tasks, appointments]);

  return { getEventsForDate, getDotColors, getUpcomingEvents };
}


/* ════════════════════════════════════════════════════
   Floating Draggable Day Card
   ════════════════════════════════════════════════════ */

const CARD_W = 340;
const CARD_MAX_H = 500;
const DRAG_HINT_KEY = 'planora-drag-hint-shown';

const DayFloatingCard = memo(function DayFloatingCard({
  date, events, onClose, anchorRect
}: {
  date: Date;
  events: DayEvents;
  onClose: () => void;
  anchorRect: DOMRect | null;
}) {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const cardRef = useRef<HTMLDivElement>(null);

  // Drag state — all via refs for RAF perf, only re-render for non-drag state
  const posRef = useRef({ x: 0, y: 0 });
  const [, forceRender] = useState(0);
  const isDragging = useRef(false);
  const dragStart = useRef({ mx: 0, my: 0, px: 0, py: 0 });
  const rafId = useRef<number>(0);
  const [lifting, setLifting] = useState(false);
  const [showDragHint, setShowDragHint] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Mobile touch drag
  const touchDragStart = useRef({ mx: 0, my: 0, px: 0, py: 0 });
  const isTouchDragging = useRef(false);

  const totalEvents = events.tasks.length + events.appointments.length + events.milestones.length;

  // Compute initial position near anchor
  useEffect(() => {
    if (!anchorRect) {
      if (isMobile) {
        posRef.current = { x: 16, y: window.innerHeight - 420 };
      } else {
        posRef.current = { x: (window.innerWidth - CARD_W) / 2, y: (window.innerHeight - 400) / 2 };
      }
    } else {
      const x = anchorRect.right + 12;
      const y = anchorRect.top;
      const clampedX = Math.min(x, window.innerWidth - CARD_W - 16);
      const clampedY = Math.min(Math.max(y, 8), window.innerHeight - CARD_MAX_H - 8);
      // If it would overlap the left side, put it to the left of anchor
      if (clampedX < anchorRect.left) {
        posRef.current = { x: Math.max(8, anchorRect.left - CARD_W - 12), y: clampedY };
      } else {
        posRef.current = { x: clampedX, y: clampedY };
      }
    }
    applyTransform();
    // Trigger open animation
    requestAnimationFrame(() => setIsOpen(true));

    // Drag hint
    if (!localStorage.getItem(DRAG_HINT_KEY)) {
      setShowDragHint(true);
      const t = setTimeout(() => {
        setShowDragHint(false);
        localStorage.setItem(DRAG_HINT_KEY, '1');
      }, 2500);
      return () => clearTimeout(t);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only on mount

  const applyTransform = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = `translate(${posRef.current.x}px, ${posRef.current.y}px)`;
    }
  };

  const clampPos = (x: number, y: number) => {
    const w = isMobile ? window.innerWidth - 32 : CARD_W;
    return {
      x: Math.max(0, Math.min(x, window.innerWidth - w)),
      y: Math.max(0, Math.min(y, window.innerHeight - 100)),
    };
  };

  // Mouse drag
  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isDragging.current = true;
    dragStart.current = { mx: e.clientX, my: e.clientY, px: posRef.current.x, py: posRef.current.y };
    setLifting(true);
  };

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      cancelAnimationFrame(rafId.current);
      rafId.current = requestAnimationFrame(() => {
        const dx = e.clientX - dragStart.current.mx;
        const dy = e.clientY - dragStart.current.my;
        const clamped = clampPos(dragStart.current.px + dx, dragStart.current.py + dy);
        posRef.current = clamped;
        applyTransform();
      });
    };
    const onMouseUp = () => {
      if (!isDragging.current) return;
      isDragging.current = false;
      cancelAnimationFrame(rafId.current);
      setLifting(false);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      cancelAnimationFrame(rafId.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Touch drag
  const onTouchStartDrag = (e: React.TouchEvent) => {
    const t = e.touches[0];
    isTouchDragging.current = true;
    touchDragStart.current = { mx: t.clientX, my: t.clientY, px: posRef.current.x, py: posRef.current.y };
    setLifting(true);
  };

  useEffect(() => {
    const onTouchMove = (e: TouchEvent) => {
      if (!isTouchDragging.current) return;
      const t = e.touches[0];
      cancelAnimationFrame(rafId.current);
      rafId.current = requestAnimationFrame(() => {
        const dx = t.clientX - touchDragStart.current.mx;
        const dy = t.clientY - touchDragStart.current.my;
        const clamped = clampPos(touchDragStart.current.px + dx, touchDragStart.current.py + dy);
        posRef.current = clamped;
        applyTransform();
      });
    };
    const onTouchEnd = () => {
      if (!isTouchDragging.current) return;
      isTouchDragging.current = false;
      cancelAnimationFrame(rafId.current);
      setLifting(false);
    };
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    return () => {
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close on escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Build grouped event sections
  const sections: { key: string; emoji: string; title: string; color: string; items: React.ReactNode[] }[] = [];

  if (events.appointments.length > 0) {
    sections.push({
      key: 'appts', emoji: '🗓', title: 'APPOINTMENTS', color: DOT_COLORS.appointment,
      items: events.appointments.map(a => (
        <EventRow key={a.id} color={a.color} icon={<Calendar className="w-4 h-4" />}
          title={a.title} subtitle={`${a.startTime}${a.endTime ? ` → ${a.endTime}` : ''}${a.location ? ` · ${a.location}` : ''}`}
          badge={<Badge className={`${typeBadgeColors[a.type] || typeBadgeColors.Other} border-0 text-[9px] px-1.5`}>{a.type}</Badge>}
        />
      ))
    });
  }
  if (events.tasks.length > 0) {
    sections.push({
      key: 'tasks', emoji: '✅', title: 'TASKS', color: DOT_COLORS.task,
      items: events.tasks.map(t => (
        <EventRow key={t.id} color={DOT_COLORS.task} icon={<CheckSquare className={cn("w-4 h-4", t.status === 'completed' ? 'text-emerald-500' : 'text-muted-foreground')} />}
          title={t.title} subtitle={t.status} strikethrough={t.status === 'completed'}
          badge={<Badge className={`text-[9px] px-1.5 border ${priorityBadge[t.priority]}`}>{t.priority}</Badge>}
        />
      ))
    });
  }
  if (events.milestones.length > 0) {
    sections.push({
      key: 'milestones', emoji: '🚀', title: 'MILESTONES', color: DOT_COLORS.milestone,
      items: events.milestones.map(m => (
        <EventRow key={m.id} color={DOT_COLORS.milestone} icon={<Flag className="w-4 h-4 text-orange-500" />}
          title={m.name} subtitle={m.projectName || ''}
          badge={<Badge variant="outline" className="text-[9px] px-1.5">{m.status}</Badge>}
        />
      ))
    });
  }


  const statPills = [
    { emoji: '🟣', count: events.appointments.length },
    { emoji: '🔴', count: events.tasks.length },
    { emoji: '🟠', count: events.milestones.length },
  ];

  const cardWidth = isMobile ? 'calc(100vw - 32px)' : `${CARD_W}px`;

  return (
    <div
      ref={cardRef}
      className={cn(
        "fixed top-0 left-0 z-[300] flex flex-col overflow-hidden",
        isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.85]',
        lifting ? 'scale-[1.02]' : '',
      )}
      style={{
        width: cardWidth,
        maxHeight: isMobile ? '65vh' : CARD_MAX_H,
        willChange: 'transform',
        borderRadius: '24px',
        background: 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.6)',
        boxShadow: lifting
          ? '0 30px 70px rgba(109,40,217,0.28), 0 0 0 1px rgba(139,92,246,0.2)'
          : '0 20px 50px rgba(109,40,217,0.18), 0 0 0 1px rgba(139,92,246,0.1)',
        transition: 'opacity 220ms cubic-bezier(0.34,1.56,0.64,1), box-shadow 200ms ease',
      }}
    >
      {/* Header — drag handle */}
      <div
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStartDrag}
        className={cn(
          "flex items-center justify-between px-5 py-4 flex-shrink-0 select-none relative overflow-hidden",
          isDragging.current ? 'cursor-grabbing' : 'cursor-grab'
        )}
        style={{
          background: 'linear-gradient(135deg, #7C3AED, #4F46E5)',
          minHeight: 80,
        }}
      >
        {/* Decorative orbs */}
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10 blur-xl" />
        <div className="absolute -bottom-4 -left-4 w-20 h-20 rounded-full bg-white/10 blur-lg" />
        {/* Watermark */}
        <div className="absolute -right-2 -bottom-1 text-white/8">
          <Calendar className="w-20 h-20 fill-current" />
        </div>

        <div className="relative z-10 flex items-center gap-4">
          <div className="bg-white/15 backdrop-blur-md rounded-2xl px-3 py-2 border border-white/20">
            <div className="text-[36px] font-black text-white leading-none tracking-tight">{format(date, 'd')}</div>
          </div>
          <div>
            <div className="text-[15px] font-black text-white tracking-tight">{format(date, 'EEEE')}</div>
            <div className="text-[12px] text-white/70 font-medium">{format(date, 'MMMM yyyy')}</div>
          </div>
        </div>
        <div className="relative z-10 flex items-center gap-2">
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-white/10 border border-white/20">
            <GripVertical className="w-3.5 h-3.5 text-white/50" />
            <span className="text-white/40 text-[10px] font-bold">DRAG</span>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            onMouseDown={(e) => e.stopPropagation()}
            className="w-8 h-8 rounded-full flex items-center justify-center text-white/60 hover:bg-white/20 hover:text-white transition-all duration-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary stat row */}
      <div className="flex items-center gap-2 px-5 py-3 border-b border-gray-100/80 flex-shrink-0">
        {statPills.map((p, i) => (
          <div
            key={i}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all",
              p.count > 0
                ? 'bg-violet-50 text-violet-700 border border-violet-100'
                : 'bg-gray-50 text-gray-400 border border-gray-100 opacity-50'
            )}
          >
            <span>{p.emoji}</span>
            <span>{p.count}</span>
          </div>
        ))}
        {showDragHint && (
          <span className="ml-auto text-[10px] text-gray-400 font-medium animate-pulse">✨ Drag to move</span>
        )}
      </div>

      {/* Events list */}
      <div className="flex-1 overflow-y-auto sidebar-scroll" style={{ maxHeight: isMobile ? 'calc(65vh - 170px)' : 300 }}>
        {totalEvents === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center px-4">
            <div className="w-16 h-16 rounded-3xl bg-violet-50 border border-violet-100 flex items-center justify-center mb-3 text-3xl">
              🗓️
            </div>
            <p className="text-[14px] font-black text-gray-900 mb-1">Nothing scheduled</p>
            <p className="text-[12px] text-gray-400 font-medium mb-4">This day is free!</p>
            <button onClick={() => navigate('/tasks')} className="px-4 py-2 rounded-xl bg-gray-900 text-white text-[12px] font-bold hover:-translate-y-0.5 transition-all shadow-lg flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Add Task
            </button>
          </div>
        ) : (
          <div className="p-3 space-y-1">
            {sections.map(sec => (
              <div key={sec.key} className="mb-3">
                <div className="px-2 pt-1 pb-2 text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5" style={{ color: sec.color }}>
                  <span>{sec.emoji}</span> {sec.title}
                </div>
                <div className="space-y-1">{sec.items}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100/80 bg-gray-50/50 flex-shrink-0 rounded-b-[24px]">
        <span className="text-[12px] font-bold text-gray-400">{totalEvents} event{totalEvents !== 1 ? 's' : ''}</span>
        <button
          onClick={(e) => { e.stopPropagation(); navigate('/tasks'); }}
          onMouseDown={(e) => e.stopPropagation()}
          className="px-4 py-1.5 rounded-full bg-gray-900 text-white text-[11px] font-bold hover:bg-gray-800 hover:-translate-y-0.5 transition-all shadow-md flex items-center gap-1.5"
        >
          <Plus className="w-3 h-3" /> Add
        </button>
      </div>
    </div>
  );
});

function EventRow({ color, icon, title, subtitle, badge, strikethrough }: {
  color: string; icon: React.ReactNode; title: string; subtitle?: string;
  badge?: React.ReactNode; strikethrough?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-gray-50/80 transition-all duration-200 group cursor-default border border-transparent hover:border-gray-100">
      <div className="w-1 h-10 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
      <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${color}15` }}>
        <span style={{ color }}>{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className={cn("text-[13px] font-bold text-gray-900 truncate leading-snug", strikethrough && 'line-through text-gray-400')}>{title}</p>
        {subtitle && <p className="text-[11px] font-medium text-gray-400 truncate mt-0.5">{subtitle}</p>}
      </div>
      {badge && <div className="flex-shrink-0">{badge}</div>}
    </div>
  );
}

function ExpandedSection({ title, emoji, children }: { title: string; emoji: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
        <span>{emoji}</span> {title}
      </h4>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   Main Calendar Widget
   ════════════════════════════════════════════════════ */

export function CalendarWidget({ variant = 'compact', className }: CalendarWidgetProps) {
  const { currentWorkspaceId } = useStore();
  const [calMonth, setCalMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const [cardKey, setCardKey] = useState(0); // remount card on fresh open
  const [fadeKey, setFadeKey] = useState(0);
  const { getEventsForDate, getDotColors, getUpcomingEvents } = useCalendarEvents(currentWorkspaceId);

  const monthStart = startOfMonth(calMonth);
  const monthEnd = endOfMonth(calMonth);
  const calDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = (getDay(monthStart) + 6) % 7;

  const prevMonthEnd = new Date(calMonth.getFullYear(), calMonth.getMonth(), 0);
  const prevDays = Array.from({ length: startPad }, (_, i) =>
    new Date(prevMonthEnd.getFullYear(), prevMonthEnd.getMonth(), prevMonthEnd.getDate() - startPad + i + 1)
  );

  const totalSlots = prevDays.length + calDays.length;
  const remainingSlots = totalSlots % 7 === 0 ? 0 : 7 - (totalSlots % 7);
  const nextDays = Array.from({ length: remainingSlots }, (_, i) =>
    new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, i + 1)
  );

  const allDays = [...prevDays, ...calDays, ...nextDays];

  const changeMonth = (dir: 1 | -1) => {
    setCalMonth(m => dir === 1 ? addMonths(m, 1) : subMonths(m, 1));
    setFadeKey(k => k + 1);
    setSelectedDate(null);
  };

  const goToToday = () => {
    setCalMonth(new Date());
    setFadeKey(k => k + 1);
    setSelectedDate(null);
  };

  const handleDayClick = (day: Date, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (selectedDate && isSameDay(selectedDate, day)) {
      setSelectedDate(null);
    } else if (selectedDate) {
      // Card already open — just update date, keep position (no new anchorRect)
      setSelectedDate(day);
    } else {
      // Fresh open
      setAnchorRect(rect);
      setSelectedDate(day);
      setCardKey(k => k + 1);
    }
  };

  const selectedEvents = selectedDate ? getEventsForDate(format(selectedDate, 'yyyy-MM-dd')) : null;
  const isFullVariant = variant === 'full';
  const upcoming = variant === 'compact' ? getUpcomingEvents(2) : [];

  const now = new Date();
  const currentWeekRow = isFullVariant && isSameMonth(calMonth, now) ? Math.floor(
    (prevDays.length + now.getDate() - 1) / 7
  ) : -1;

  const isWeekend = (dayIndex: number) => {
    const col = dayIndex % 7;
    return col === 5 || col === 6;
  };

  return (
    <div
      className={cn("relative bg-white/60 backdrop-blur-xl border border-white/80 dark:border-slate-800/80 rounded-[28px] overflow-hidden dark:bg-slate-900/60", className)}
      style={{ boxShadow: '0 8px 30px rgba(109,40,217,0.07), 0 0 0 1px rgba(139,92,246,0.06)' }}
    >
      {/* Subtle ambient orb */}
      <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-[60px] bg-violet-500/8 pointer-events-none" />
      <div className="p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-[22px] font-black text-gray-900 dark:text-white tracking-tight">{format(calMonth, 'MMMM')}</h2>
            <p className="text-[13px] font-bold text-gray-400">{format(calMonth, 'yyyy')}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => changeMonth(-1)}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-white/80 dark:bg-slate-800 border border-gray-200/60 dark:border-slate-700 text-gray-600 hover:bg-violet-50 hover:text-violet-600 hover:border-violet-200 transition-all duration-200 shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={goToToday}
              className="px-4 py-1.5 rounded-full bg-gray-900 text-white text-[12px] font-bold hover:bg-gray-800 hover:-translate-y-0.5 transition-all duration-200 shadow-md"
            >
              Today
            </button>
            <button
              onClick={() => changeMonth(1)}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-white/80 dark:bg-slate-800 border border-gray-200/60 dark:border-slate-700 text-gray-600 hover:bg-violet-50 hover:text-violet-600 hover:border-violet-200 transition-all duration-200 shadow-sm"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Day names */}
        <div className="grid grid-cols-7 mb-2">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
            <div key={d} className={cn(
              "text-center text-[11px] font-black uppercase tracking-wider py-2",
              i >= 5 ? 'text-violet-400' : 'text-gray-400'
            )}>{d}</div>
          ))}
        </div>

        {/* Grid */}
        <div key={fadeKey} className="grid grid-cols-7 animate-fade-in rounded-2xl overflow-hidden border border-gray-100/80 dark:border-slate-800/60 shadow-inner">
          {allDays.map((day, i) => {
            const inMonth = isSameMonth(day, calMonth);
            const today = isToday(day);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const dateStr = format(day, 'yyyy-MM-dd');
            const dots = inMonth ? getDotColors(dateStr) : [];
            const rowIndex = Math.floor(i / 7);
            const isCurrentWeekRow = isFullVariant && isSameMonth(calMonth, now) && rowIndex === currentWeekRow;
            const weekend = isWeekend(i);
            const isLastInRow = i % 7 === 6;
            const totalRows = Math.ceil(allDays.length / 7);
            const isLastRow = rowIndex === totalRows - 1;

            return (
              <button
                key={i}
                onClick={(e) => handleDayClick(day, e)}
                className={cn(
                  "flex flex-col items-start p-2 transition-all duration-200 cursor-pointer text-left relative group/day",
                  isFullVariant ? 'min-h-[60px] sm:min-h-[84px]' : 'min-h-[48px]',
                  !isLastInRow && 'border-r border-gray-100/80 dark:border-slate-800/50',
                  !isLastRow && 'border-b border-gray-100/80 dark:border-slate-800/50',
                  !inMonth && 'opacity-25',
                  inMonth && !isSelected && !today && 'hover:bg-violet-50/60 dark:hover:bg-violet-900/10',
                  isSelected && !today && 'bg-violet-50 dark:bg-violet-900/20',
                  isCurrentWeekRow && !isSelected && !today && 'bg-gray-50/60 dark:bg-slate-800/30',
                  weekend && !isSelected && !isCurrentWeekRow && !today && inMonth && 'bg-gray-50/40',
                )}
              >
                <span className={cn(
                  "text-[13px] font-bold flex items-center justify-center rounded-full flex-shrink-0 w-7 h-7 transition-all duration-200",
                  today && 'text-white font-black shadow-lg',
                  isSelected && !today && 'border-2 border-violet-500 text-violet-700 font-black',
                  !today && !isSelected && inMonth && !weekend && 'text-gray-800 dark:text-gray-200',
                  !today && !isSelected && weekend && inMonth && 'text-violet-500 dark:text-violet-400',
                  !inMonth && 'text-gray-400',
                )}
                style={today ? {
                  background: 'linear-gradient(135deg, #7C3AED, #4F46E5)',
                  boxShadow: '0 4px 12px rgba(124,58,237,0.4), 0 0 0 3px rgba(124,58,237,0.15)'
                } : undefined}
                >
                  {format(day, 'd')}
                </span>
                {dots.length > 0 && (
                  <div className="flex gap-[3px] mt-auto pt-1 items-center justify-center w-full">
                    {dots.slice(0, 3).map((dot, di) => (
                      <span key={di} className="w-1.5 h-1.5 rounded-full flex-shrink-0 shadow-sm" style={{ backgroundColor: dot.color }} />
                    ))}
                    {dots.length > 3 && <span className="text-[8px] text-gray-400 leading-none font-bold">+{dots.length - 3}</span>}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Upcoming strip (compact only) */}
        {variant === 'compact' && upcoming.length > 0 && (
          <div className="mt-5 pt-4 border-t border-gray-100/80 dark:border-slate-800/60">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Upcoming</h4>
            <div className="space-y-2">
              {upcoming.map((ev, i) => (
                <div key={i} className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/60 dark:bg-slate-800/40 border border-gray-100/80 dark:border-slate-700/50 hover:shadow-sm transition-all duration-200">
                  <div className="w-2 h-8 rounded-full flex-shrink-0" style={{ backgroundColor: ev.color }} />
                  <span className="text-[13px] font-bold text-gray-900 dark:text-white truncate flex-1">{ev.title}</span>
                  <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
                    {ev.time && <span className="text-[10px] font-bold text-gray-500">{ev.time}</span>}
                    <span className="text-[10px] font-bold text-gray-400">{format(new Date(ev.date), 'MMM d')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Floating day card */}
      {selectedDate && selectedEvents && (
        <DayFloatingCard
          key={cardKey}
          date={selectedDate}
          events={selectedEvents}
          onClose={() => setSelectedDate(null)}
          anchorRect={anchorRect}
        />
      )}
    </div>
  );
}

export default CalendarWidget;
