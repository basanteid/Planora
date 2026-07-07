import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Badge } from '@/components/ui/badge';
import { CalendarClock, CheckCircle2, Clock, ChevronDown, ChevronRight, AlertTriangle, Timer, CalendarDays, Sparkles, FolderKanban, Target, ListChecks, BookOpen } from 'lucide-react';
import { format, isBefore, isToday, addDays, startOfDay, endOfDay, isAfter, formatDistanceToNow } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface DeadlineItem {
  id: string;
  name: string;
  type: 'Project' | 'Milestone' | 'Task' | 'Assignment';
  date: Date;
  status?: string;
  parentContext?: string;
}

export default function DeadlinesPage() {
  const { projects, milestones, tasks, currentWorkspaceId } = useStore();
  const [typeFilter, setTypeFilter] = useState('all');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  if (!currentWorkspaceId) return <div className="text-center py-20 text-muted-foreground font-medium">Select a workspace first</div>;

  const items: DeadlineItem[] = [];

  projects.filter(p => p.workspaceId === currentWorkspaceId && p.deadline).forEach(p => {
    items.push({ id: p.id, name: p.name, type: 'Project', date: new Date(p.deadline!), status: p.status });
  });
  (milestones || []).filter(m => {
    const proj = projects.find(p => p.id === m.projectId);
    return proj?.workspaceId === currentWorkspaceId && m.deadline;
  }).forEach(m => {
    const proj = projects.find(p => p.id === m.projectId);
    items.push({ id: m.id, name: m.name, type: 'Milestone', date: new Date(m.deadline!), status: m.status, parentContext: proj ? `in Project: ${proj.name}` : undefined });
  });
  tasks.filter(t => t.workspaceId === currentWorkspaceId && t.deadline).forEach(t => {
    const proj = t.projectId ? projects.find(p => p.id === t.projectId) : undefined;
    items.push({ id: t.id, name: t.title, type: 'Task', date: new Date(t.deadline!), status: t.status, parentContext: proj ? `Task in ${proj.name}` : undefined });
  });

  const filtered = typeFilter === 'all' ? items : items.filter(i => i.type === typeFilter);

  const now = new Date();
  const todayEnd = endOfDay(now);
  const weekEnd = endOfDay(addDays(now, 7));

  const overdue = filtered.filter(i => isBefore(i.date, startOfDay(now)) && i.status !== 'completed').sort((a, b) => a.date.getTime() - b.date.getTime());
  const dueToday = filtered.filter(i => isToday(i.date) && i.status !== 'completed').sort((a, b) => a.date.getTime() - b.date.getTime());
  const thisWeek = filtered.filter(i => isAfter(i.date, todayEnd) && isBefore(i.date, weekEnd) && i.status !== 'completed').sort((a, b) => a.date.getTime() - b.date.getTime());
  const upcoming = filtered.filter(i => isAfter(i.date, weekEnd) && i.status !== 'completed').sort((a, b) => a.date.getTime() - b.date.getTime());

  const allEmpty = overdue.length === 0 && dueToday.length === 0 && thisWeek.length === 0 && upcoming.length === 0;

  const toggleSection = (key: string) => setCollapsed(prev => ({ ...prev, [key]: !prev[key] }));

  const typeBadge: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
    Project:    { bg: 'bg-blue-100', text: 'text-blue-700', icon: <FolderKanban className="w-3 h-3" /> },
    Milestone:  { bg: 'bg-violet-100', text: 'text-violet-700', icon: <Target className="w-3 h-3" /> },
    Task:       { bg: 'bg-orange-100', text: 'text-orange-700', icon: <ListChecks className="w-3 h-3" /> },
    Assignment: { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: <BookOpen className="w-3 h-3" /> },
  };

  const sectionConfig = [
    { key: 'overdue', title: 'Overdue', items: overdue, colorTheme: 'red', emptyMsg: "You're all caught up! No overdue items 🎉", icon: AlertTriangle },
    { key: 'today', title: 'Due Today', items: dueToday, colorTheme: 'orange', emptyMsg: 'Nothing due today — enjoy your day!', icon: Timer },
    { key: 'week', title: 'This Week', items: thisWeek, colorTheme: 'amber', emptyMsg: 'Clear week ahead!', icon: CalendarDays },
    { key: 'upcoming', title: 'Upcoming', items: upcoming, colorTheme: 'violet', emptyMsg: 'No upcoming deadlines scheduled', icon: Sparkles },
  ];

  const statCards = [
    { label: 'Overdue', count: overdue.length, theme: { orb: 'bg-red-500/25', watermark: 'text-red-500/10', iconBg: 'bg-red-500', shadow: 'shadow-red-500/30', border: 'border-red-200/60' }, icon: AlertTriangle },
    { label: 'Due Today', count: dueToday.length, theme: { orb: 'bg-orange-500/25', watermark: 'text-orange-500/10', iconBg: 'bg-orange-500', shadow: 'shadow-orange-500/30', border: 'border-orange-200/60' }, icon: Timer },
    { label: 'This Week', count: thisWeek.length, theme: { orb: 'bg-amber-500/25', watermark: 'text-amber-500/10', iconBg: 'bg-amber-500', shadow: 'shadow-amber-500/30', border: 'border-amber-200/60' }, icon: CalendarDays },
    { label: 'Upcoming', count: upcoming.length, theme: { orb: 'bg-violet-500/25', watermark: 'text-violet-500/10', iconBg: 'bg-violet-500', shadow: 'shadow-violet-500/30', border: 'border-violet-200/60' }, icon: Sparkles },
  ];

  const getTimeLabel = (item: DeadlineItem, sectionKey: string) => {
    if (sectionKey === 'overdue') return <span className="text-red-600 text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-100">{formatDistanceToNow(item.date, { addSuffix: true })}</span>;
    if (sectionKey === 'today') return <span className="text-orange-600 text-[11px] font-bold px-2 py-0.5 rounded-full bg-orange-100">Today</span>;
    if (sectionKey === 'week') return <span className="text-amber-600 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100">{Math.ceil((item.date.getTime() - now.getTime()) / 86400000)} days</span>;
    return <span className="text-violet-600 text-[11px] font-bold px-2 py-0.5 rounded-full bg-violet-100">{formatDistanceToNow(item.date, { addSuffix: true })}</span>;
  };

  return (
    <div className="space-y-8 page-enter">
      {/* ── Header ─────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white/60 backdrop-blur-xl border border-white/80 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-[40px] bg-red-500/10 pointer-events-none" />
        <div className="relative z-10">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900">Deadlines</h1>
          <p className="text-[13px] font-medium text-gray-400 mt-1">Track and manage all your upcoming and overdue items</p>
        </div>
        <div className="relative z-10">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px] h-11 rounded-2xl border-gray-200 bg-white/80 backdrop-blur-md text-[13px] font-bold focus:border-red-400 shadow-sm">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-none shadow-xl">
              <SelectItem value="all" className="font-bold">All Types</SelectItem>
              <SelectItem value="Project" className="font-bold text-blue-600">Project</SelectItem>
              <SelectItem value="Milestone" className="font-bold text-violet-600">Milestone</SelectItem>
              <SelectItem value="Task" className="font-bold text-orange-600">Task</SelectItem>
              <SelectItem value="Assignment" className="font-bold text-emerald-600">Assignment</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ── Stat Strip (Glassmorphism Cards) ───── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(card => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`group relative bg-white/60 backdrop-blur-xl border ${card.theme.border} rounded-[24px] p-5 shadow-[0_8px_25px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_45px_rgba(0,0,0,0.08)] hover:-translate-y-2 transition-all duration-500 overflow-hidden cursor-default`}
            >
              {/* Glowing Orb */}
              <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full blur-[30px] ${card.theme.orb} transition-transform duration-700 group-hover:scale-150`} />
              
              {/* Watermark Icon */}
              <div className={`absolute -bottom-4 -right-2 ${card.theme.watermark} transition-all duration-700 group-hover:-rotate-12 group-hover:scale-110`}>
                <Icon className="w-24 h-24 fill-current" />
              </div>

              <div className="relative z-10 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${card.theme.iconBg} text-white shadow-lg ${card.theme.shadow} transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[28px] font-black text-gray-900 leading-none tracking-tight">{card.count}</div>
                  <div className="text-[12px] font-bold text-gray-500 mt-1 uppercase tracking-wider">{card.label}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Full Empty State ───────────────────── */}
      {allEmpty ? (
        <div className="relative overflow-hidden flex flex-col items-center justify-center py-24 text-center bg-white/60 backdrop-blur-xl rounded-[32px] border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[100px] bg-violet-500/10 pointer-events-none" />
          <div className="w-24 h-24 rounded-[32px] bg-violet-50 border border-violet-100 flex items-center justify-center mb-6 shadow-inner relative z-10 rotate-3">
            <CalendarClock className="w-12 h-12 text-violet-400" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2 relative z-10 tracking-tight">No deadlines yet</h2>
          <p className="text-[14px] font-medium text-gray-400 max-w-sm relative z-10">Add projects, tasks, or assignments to see their deadlines tracked here beautifully.</p>
        </div>
      ) : (
        /* ── Sections ──────────────────────────── */
        <div className="space-y-6">
          {sectionConfig.map(section => {
            const isRed = section.colorTheme === 'red';
            const isOrange = section.colorTheme === 'orange';
            const isAmber = section.colorTheme === 'amber';
            const isViolet = section.colorTheme === 'violet';
            
            const headerBg = isRed ? 'bg-red-50/80' : isOrange ? 'bg-orange-50/80' : isAmber ? 'bg-amber-50/80' : 'bg-violet-50/80';
            const headerBorder = isRed ? 'border-red-100' : isOrange ? 'border-orange-100' : isAmber ? 'border-amber-100' : 'border-violet-100';
            const textColor = isRed ? 'text-red-700' : isOrange ? 'text-orange-700' : isAmber ? 'text-amber-700' : 'text-violet-700';
            const badgeBg = isRed ? 'bg-red-100 text-red-700' : isOrange ? 'bg-orange-100 text-orange-700' : isAmber ? 'bg-amber-100 text-amber-700' : 'bg-violet-100 text-violet-700';
            
            const Icon = section.icon;

            return (
              <div key={section.key} className="rounded-[28px] overflow-hidden bg-white/40 backdrop-blur-md border border-white/60 shadow-[0_4px_20px_rgba(0,0,0,0.02)] transition-all">
                {/* Section Header */}
                <button
                  onClick={() => toggleSection(section.key)}
                  className={`w-full flex items-center gap-4 px-6 py-4 transition-colors hover:brightness-[0.97] cursor-pointer ${headerBg} border-b ${headerBorder}`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center bg-white shadow-sm ${textColor}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className={`text-[15px] font-black tracking-tight ${textColor}`}>{section.title}</span>
                  <Badge className={`ml-auto text-[11px] px-2.5 py-0.5 font-bold border-0 shadow-sm ${badgeBg}`}>
                    {section.items.length}
                  </Badge>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center bg-white shadow-sm transition-transform duration-300 ${collapsed[section.key] ? '-rotate-90' : 'rotate-0'}`}>
                    <ChevronDown className={`w-3.5 h-3.5 ${textColor}`} />
                  </div>
                </button>

                {/* Section Content */}
                <div
                  className="transition-all duration-300 ease-in-out overflow-hidden"
                  style={{
                    maxHeight: collapsed[section.key] ? 0 : 3000,
                    opacity: collapsed[section.key] ? 0 : 1,
                  }}
                >
                  {section.items.length === 0 ? (
                    <div className="text-center py-12 px-4 bg-white/40">
                      <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3 opacity-60" />
                      <p className="text-[14px] font-bold text-gray-400">{section.emptyMsg}</p>
                    </div>
                  ) : (
                    <div className="p-4 space-y-3 bg-white/20">
                      {section.items.map(item => {
                        const tb = typeBadge[item.type];
                        return (
                          <div
                            key={`${item.type}-${item.id}`}
                            className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white/80 backdrop-blur-xl rounded-[20px] p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 border border-gray-100 group cursor-default"
                          >
                            <div className="flex items-center gap-4 flex-1 min-w-0">
                              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner ${tb.bg} ${tb.text}`}>
                                {tb.icon}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[15px] font-black text-gray-900 truncate group-hover:text-black transition-colors">{item.name}</p>
                                {item.parentContext && (
                                  <p className="text-[12px] font-bold text-gray-400 mt-0.5 truncate">{item.parentContext}</p>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between sm:justify-end gap-4 mt-3 sm:mt-0 pt-3 sm:pt-0 border-t border-gray-100 sm:border-0">
                              <Badge className={`text-[10px] px-2.5 py-1 font-bold border-0 shadow-sm gap-1.5 ${tb.bg} ${tb.text}`}>
                                {item.type}
                              </Badge>
                              <div className="flex flex-col items-end gap-1">
                                <span className="text-[12px] font-bold text-gray-400">
                                  {format(item.date, 'MMM d, yyyy')}
                                </span>
                                {getTimeLabel(item, section.key)}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
