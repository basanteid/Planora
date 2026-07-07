import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { 
  CheckSquare, Calendar, AlertCircle, TrendingUp, Folder, 
  Clock, User, Flag, ArrowRight,
  Briefcase, Target, CalendarDays, ExternalLink, ChevronRight,
  TrendingDown, ListTodo, Plus, Search
} from 'lucide-react';
import { 
  AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend as RechartsLegend
} from 'recharts';
import { format, parseISO, formatDistanceToNow, isToday, isBefore } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { CalendarWidget } from '@/components/common/CalendarWidget';
import dashboardWelcome from '@/assets/illustrations/dashboard-welcome.png';
import emptyWorkspace from '@/assets/illustrations/empty-workspace.png';

// ─── HELPER COMPONENTS ───

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<number | null>(null);

  useEffect(() => {
    const duration = 800;
    const startTime = performance.now();
    const startValue = display;
    
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const currentVal = Math.floor(startValue + (value - startValue) * easedProgress);
      setDisplay(currentVal);
      if (progress < 1) ref.current = requestAnimationFrame(animate);
    };
    ref.current = requestAnimationFrame(animate);
    return () => { if (ref.current) cancelAnimationFrame(ref.current); };
  }, [value]);

  return <>{display || value}</>;
}



const priorityBadgeColors: Record<string, string> = {
  high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  medium: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
};

// ─── MAIN COMPONENT ───

const DashboardPage = () => {
  const store = useStore();
  const navigate = useNavigate();
  
  const {
    tasks = [],
    projects = [],
    milestones = [],
    currentWorkspaceId,
    currentUser,
    updateTask,
  } = store;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _notes: never[] = []; // Removed feature placeholder

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split('T')[0];

  // ─── FILTERED DATA ───
  const wsTasks = useMemo(() =>
    tasks.filter(t => t.workspaceId === currentWorkspaceId),
    [tasks, currentWorkspaceId]
  );
  const wsProjects = useMemo(() =>
    projects.filter(p => p.workspaceId === currentWorkspaceId),
    [projects, currentWorkspaceId]
  );
  const wsMilestones = useMemo(() =>
    milestones.filter(m =>
      projects.find(p => p.id === m.projectId)?.workspaceId === currentWorkspaceId
    ),
    [milestones, projects, currentWorkspaceId]
  );

  // ─── CALCULATIONS ───
  const totalTasks = wsTasks.length;
  const completedTasks = wsTasks.filter(t => t.status === 'completed').length;
  const inProgressTasks = wsTasks.filter(t => t.status === 'in-progress').length;
  const todoTasks = wsTasks.filter(t => t.status === 'todo').length;
  const completionRate = totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const tasksDueToday = wsTasks.filter(t =>
    t.deadline === todayStr && t.status !== 'completed'
  ).length;

  const overdueTasks = wsTasks.filter(t => {
    if (!t.deadline || t.status === 'completed') return false;
    const d = new Date(t.deadline); d.setHours(0,0,0,0);
    return d < today;
  }).length;

  const in7Days = new Date(today);
  in7Days.setDate(in7Days.getDate() + 7);

  const upcomingDeadlinesCount = [
    ...wsTasks.filter(t => {
      if (!t.deadline || t.status === 'completed') return false;
      const d = new Date(t.deadline); d.setHours(0,0,0,0);
      return d > today && d <= in7Days;
    }),
    ...wsMilestones.filter(m => {
      if (!m.deadline || m.status === 'completed') return false;
      const d = new Date(m.deadline); d.setHours(0,0,0,0);
      return d > today && d <= in7Days;
    }),
    ...wsProjects.filter(p => {
      if (!p.deadline || p.status === 'completed') return false;
      const d = new Date(p.deadline); d.setHours(0,0,0,0);
      return d > today && d <= in7Days;
    }),
  ].length;

  const activeProjects = wsProjects.filter(p => p.status === 'active').length;
  const completedProjects = wsProjects.filter(p => p.status === 'completed').length;



  const dateRange = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - 7 + i); // 7 days ago to 6 days ahead
    return d.toISOString().split('T')[0];
  });

  const timelineData = dateRange.map(dateStr => {
    const d = new Date(dateStr);
    return {
      day: `${d.getDate()} ${d.toLocaleDateString('en', { month: 'short' })}`,
      'Completed': wsTasks.filter(t => {
        if (t.status !== 'completed') return false;
        if (t.completedAt) return t.completedAt.startsWith(dateStr);
        return t.deadline === dateStr || t.createdAt.startsWith(dateStr);
      }).length,
      'In Progress': wsTasks.filter(t => {
        if (t.status !== 'in-progress') return false;
        const targetDate = t.deadline || t.createdAt.split('T')[0];
        return targetDate === dateStr;
      }).length,
      'To Do': wsTasks.filter(t => {
        if (t.status !== 'todo') return false;
        const targetDate = t.deadline || t.createdAt.split('T')[0];
        return targetDate === dateStr;
      }).length,
    };
  });


  const recentTasks = [...wsTasks]
    .sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5);


  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const isAllZeros = timelineData.every(d => d['Completed'] === 0 && d['In Progress'] === 0 && d['To Do'] === 0);

  const pieData = [
    { name: 'Completed', value: completedTasks, color: '#10B981' },
    { name: 'In Progress', value: inProgressTasks, color: '#8B5CF6' },
    { name: 'To do', value: todoTasks, color: '#9CA3AF' },
  ];
  const cardBase = "relative bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white/80 dark:border-slate-800/80 rounded-[24px] shadow-[0_8px_25px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] transition-all duration-500 hover:-translate-y-1.5 overflow-hidden p-[24px] group";
  
  if (!currentWorkspaceId) {
     return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
           <img src={emptyWorkspace} alt="Empty Workspace" className="w-48 h-48 opacity-50 mb-6" />
           <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">No workspace selected</h2>
           <p className="text-slate-500 mb-8 max-w-sm">Please select a workspace from the sidebar to view your dashboard.</p>
           <button onClick={() => navigate('/workspaces')} className="px-6 py-2.5 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors shadow-lg shadow-purple-600/30 hover:shadow-xl hover:-translate-y-0.5 duration-300">Go to Workspaces</button>
        </div>
     );
  }

  const isEmptyWorkspace = wsTasks.length === 0 && wsProjects.length === 0;

  return (
    <div className="space-y-[32px] page-enter pb-10">
      
      {/* SECTION 1 — WELCOME BANNER */}
      <div className="relative rounded-[24px] overflow-hidden shadow-[0_20px_40px_rgba(124,58,237,0.15)] bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-600 group">
        {/* Background Patterns */}
        <div className="absolute inset-0 opacity-[0.1]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} />
        
        {/* Animated Glow Spots */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-[80px] -mr-32 -mt-32 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-400/20 rounded-full blur-[60px] -ml-20 -mb-20" />

        <div className="relative flex flex-col md:flex-row items-center justify-between px-8 py-10 gap-8">
          <div className="flex-1 text-center md:text-left relative z-10">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2 tracking-tight">
              {greeting}, {currentUser?.name}! 👋
            </h1>
            <p className="text-purple-100/90 text-[18px] font-medium max-w-xl">
              {overdueTasks > 0 
                ? `You have ${overdueTasks} overdue task(s) that need attention.`
                : tasksDueToday > 0 
                  ? `You have ${tasksDueToday} task(s) due today. Let's get to it!`
                  : "Everything is on track. Have a productive day! ✨"
              }
            </p>
            
            <div className="flex flex-wrap gap-3 mt-8 justify-center md:justify-start">
              {[
                { label: 'Projects', value: wsProjects.length, icon: Folder, path: '/projects' },
                { label: 'Done', value: completedTasks, icon: CheckSquare, path: '/tasks' },
              ].map(pill => (
                <button
                  key={pill.label}
                  onClick={() => navigate(pill.path)}
                  className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-white text-sm font-bold flex items-center gap-2 hover:bg-white/20 hover:scale-105 transition-all border border-white/10 shadow-lg"
                >
                  <pill.icon className="w-4 h-4 text-purple-200" />
                  <span>{pill.value} {pill.label}</span>
                </button>
              ))}
            </div>
          </div>
          
          <div className="relative flex-shrink-0 z-10 hidden md:flex items-center gap-8">
            <div className="hidden lg:flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 shadow-xl hover:scale-105 transition-transform duration-500">
               <div className="relative w-12 h-12">
                  <svg className="w-full h-full transform -rotate-90">
                     <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-white/10" />
                     <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" strokeDasharray={125.6} strokeDashoffset={125.6 * (1 - completionRate / 100)} className="text-white transition-all duration-1000" strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white">
                     {completionRate}%
                  </div>
               </div>
               <div>
                  <p className="text-white/60 text-[10px] font-black uppercase tracking-widest mb-0.5">Focus Progress</p>
                  <p className="text-white text-sm font-bold">Today's Goals</p>
               </div>
            </div>
            
            <div className="relative group/img">
               <div className="absolute inset-0 bg-white/20 rounded-full blur-3xl animate-pulse group-hover/img:bg-white/30 transition-all" />
               <img 
                 src={dashboardWelcome} 
                 alt="Welcome" 
                 className="w-48 h-48 lg:w-56 lg:h-56 object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.3)] transform group-hover/img:scale-105 transition-transform duration-500" 
               />
            </div>
          </div>
        </div>
      </div>

      {isEmptyWorkspace ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
           <div className="bg-white/60 backdrop-blur-xl dark:bg-slate-900/60 rounded-[24px] p-10 border border-white/80 dark:border-slate-800 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col items-center text-center">
              <img src={emptyWorkspace} alt="Empty" className="w-56 h-56 mb-8 drop-shadow-xl" />
              <h2 className="text-[24px] font-bold text-slate-900 dark:text-white mb-2">Your workspace is empty</h2>
              <p className="text-slate-500 mb-8 max-w-sm">Start by creating a project or adding your first task to get things moving.</p>
              <div className="flex gap-4">
                 <button onClick={() => navigate('/projects')} className="px-6 py-3 bg-purple-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-purple-700 hover:-translate-y-1 transition-all duration-300 shadow-lg shadow-purple-600/30">
                    <Plus className="w-5 h-5" /> New Project
                 </button>
                 <button onClick={() => navigate('/tasks')} className="px-6 py-3 bg-white border border-gray-200 dark:bg-slate-800 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl font-bold flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-slate-700 hover:-translate-y-1 transition-all duration-300 shadow-sm">
                    <Plus className="w-5 h-5" /> New Task
                 </button>
              </div>
           </div>
        </div>
      ) : (
        <>
          {/* SECTION 2 — PRIMARY STAT CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[24px]">
            {/* Card 1 — Total Tasks */}
            <div className={cardBase}>
              <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-[32px] transition-transform duration-700 group-hover:scale-150 opacity-50 bg-violet-500/30" />
              <div className="absolute -bottom-6 -right-4 transition-transform duration-700 group-hover:-rotate-12 group-hover:scale-110 text-violet-500/5">
                <CheckSquare className="w-32 h-32 fill-current" />
              </div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-[48px] h-[48px] rounded-2xl flex items-center justify-center bg-violet-500 text-white shadow-lg shadow-violet-500/30 transform group-hover:scale-110 transition-transform duration-300">
                    <CheckSquare className="w-[24px] h-[24px]" />
                  </div>
                </div>
                <div className="mb-2">
                  <p className="text-[14px] text-slate-500 font-bold uppercase tracking-wider mb-1">Total Tasks</p>
                  <p className="text-[40px] font-black text-slate-900 dark:text-white leading-none tracking-tight">
                    <AnimatedNumber value={totalTasks} />
                  </p>
                </div>
                <p className="text-[13px] font-medium text-slate-500">
                  <span className="text-violet-600 font-bold">{completedTasks}</span> completed · <span className="text-slate-700 dark:text-slate-300 font-bold">{inProgressTasks}</span> active
                </p>
              </div>
            </div>

            {/* Card 2 — Tasks Due Today */}
            <div className={cardBase}>
              <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-[32px] transition-transform duration-700 group-hover:scale-150 opacity-50 bg-orange-500/30" />
              <div className="absolute -bottom-6 -right-4 transition-transform duration-700 group-hover:-rotate-12 group-hover:scale-110 text-orange-500/5">
                <Calendar className="w-32 h-32 fill-current" />
              </div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-[48px] h-[48px] rounded-2xl flex items-center justify-center bg-orange-500 text-white shadow-lg shadow-orange-500/30 transform group-hover:scale-110 transition-transform duration-300">
                    <Calendar className="w-[24px] h-[24px]" />
                  </div>
                </div>
                <div className="mb-2">
                  <p className="text-[14px] text-slate-500 font-bold uppercase tracking-wider mb-1">Due Today</p>
                  <p className="text-[40px] font-black text-slate-900 dark:text-white leading-none tracking-tight">
                    <AnimatedNumber value={tasksDueToday} />
                  </p>
                </div>
                <p className="text-[13px] font-medium text-slate-500">
                  {tasksDueToday === 0 ? "You're all clear! 🎉" : <span className="text-orange-600 font-bold">{tasksDueToday} tasks pending</span>}
                </p>
              </div>
            </div>

            {/* Card 3 — Overdue */}
            <div className={cardBase}>
              <div className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-[32px] transition-transform duration-700 group-hover:scale-150 opacity-50 ${overdueTasks > 0 ? 'bg-red-500/30' : 'bg-emerald-500/30'}`} />
              <div className={`absolute -bottom-6 -right-4 transition-transform duration-700 group-hover:-rotate-12 group-hover:scale-110 ${overdueTasks > 0 ? 'text-red-500/5' : 'text-emerald-500/5'}`}>
                <AlertCircle className="w-32 h-32 fill-current" />
              </div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-[48px] h-[48px] rounded-2xl flex items-center justify-center text-white shadow-lg transform group-hover:scale-110 transition-transform duration-300 ${overdueTasks > 0 ? 'bg-red-500 shadow-red-500/30' : 'bg-emerald-500 shadow-emerald-500/30'}`}>
                    <AlertCircle className="w-[24px] h-[24px]" />
                  </div>
                </div>
                <div className="mb-2">
                  <p className="text-[14px] text-slate-500 font-bold uppercase tracking-wider mb-1">Overdue</p>
                  <p className="text-[40px] font-black text-slate-900 dark:text-white leading-none tracking-tight">
                    <AnimatedNumber value={overdueTasks} />
                  </p>
                </div>
                <p className="text-[13px] font-medium text-slate-500">
                  {overdueTasks === 0 ? <span className="text-emerald-600 font-bold">All on track ✓</span> : <span className="text-red-600 font-bold">Needs attention!</span>}
                </p>
              </div>
            </div>

            {/* Card 4 — Completion Rate */}
            <div className={cardBase}>
              <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-[32px] transition-transform duration-700 group-hover:scale-150 opacity-50 bg-emerald-500/30" />
              <div className="absolute -bottom-6 -right-4 transition-transform duration-700 group-hover:-rotate-12 group-hover:scale-110 text-emerald-500/5">
                <TrendingUp className="w-32 h-32 fill-current" />
              </div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-[48px] h-[48px] rounded-2xl flex items-center justify-center bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 transform group-hover:scale-110 transition-transform duration-300">
                    <TrendingUp className="w-[24px] h-[24px]" />
                  </div>
                </div>
                <div className="mb-2">
                  <p className="text-[14px] text-slate-500 font-bold uppercase tracking-wider mb-1">Completion Rate</p>
                  <p className="text-[40px] font-black text-slate-900 dark:text-white leading-none tracking-tight">
                    {completionRate}%
                  </p>
                </div>
                <div className="w-full bg-slate-200/50 dark:bg-slate-800 h-[6px] rounded-full overflow-hidden mt-3 mb-1">
                   <div className="bg-emerald-500 h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${completionRate}%` }} />
                </div>
                <p className="text-[12px] font-bold text-slate-400">
                  {completedTasks} of {totalTasks} tasks done
                </p>
              </div>
            </div>
          </div>

          {/* SECTION 3 — SECONDARY STAT CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-[24px]">
             {/* Card 5 — Projects */}
             <div className={`${cardBase} flex items-center gap-6 p-6`}>
                <div className="absolute -left-10 -bottom-10 w-32 h-32 rounded-full blur-[40px] bg-blue-500/20 group-hover:scale-150 transition-transform duration-700" />
                <div className="w-[56px] h-[56px] rounded-[20px] flex items-center justify-center bg-blue-500 text-white shadow-lg shadow-blue-500/30 z-10 transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                   <Folder className="w-[28px] h-[28px]" />
                </div>
                <div className="flex-1 z-10">
                   <p className="text-[14px] text-slate-500 font-bold uppercase tracking-wider mb-1">Active Projects</p>
                   <p className="text-[32px] font-black text-slate-900 dark:text-white tracking-tight leading-none">
                      <AnimatedNumber value={activeProjects} />
                   </p>
                   <p className="text-[13px] font-medium text-slate-500 mt-2"><span className="text-blue-600 font-bold">{completedProjects}</span> completed</p>
                </div>
             </div>

             {/* Card 6 — Upcoming Deadlines */}
             <div className={`${cardBase} flex items-center gap-6 p-6`}>
                <div className="absolute -left-10 -bottom-10 w-32 h-32 rounded-full blur-[40px] bg-amber-500/20 group-hover:scale-150 transition-transform duration-700" />
                <div className="w-[56px] h-[56px] rounded-[20px] flex items-center justify-center bg-amber-500 text-white shadow-lg shadow-amber-500/30 z-10 transform group-hover:scale-110 group-hover:-rotate-6 transition-all duration-300">
                   <Clock className="w-[28px] h-[28px]" />
                </div>
                <div className="flex-1 z-10">
                   <p className="text-[14px] text-slate-500 font-bold uppercase tracking-wider mb-1">Upcoming (7 Days)</p>
                   <p className="text-[32px] font-black text-slate-900 dark:text-white tracking-tight leading-none">
                      <AnimatedNumber value={upcomingDeadlinesCount} />
                   </p>
                   <p className="text-[13px] font-medium text-slate-500 mt-2">tasks · milestones · projects</p>
                </div>
             </div>
           </div>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-[24px]">
            {/* SECTION 4 — PRODUCTIVITY CHART (60%) */}
            <div className={`${cardBase} lg:col-span-3 flex flex-col`}>
              <div className="absolute -top-16 -left-16 w-48 h-48 rounded-full blur-[50px] bg-violet-500/10 group-hover:scale-125 transition-transform duration-700" />
              <div className="relative z-10 flex items-center justify-between mb-6">
                 <div>
                    <h2 className="text-[18px] font-black text-slate-900 dark:text-white tracking-tight">Task Activity & Forecast</h2>
                    <p className="text-[13px] font-medium text-slate-400">Past week and upcoming 7 days</p>
                 </div>
                 <div className="px-3 py-1.5 rounded-full bg-violet-50 dark:bg-violet-900/20 text-violet-600 text-[12px] font-bold border border-violet-100 dark:border-violet-800">
                   Status Overview
                 </div>
              </div>
              
              <div className="h-[220px] w-full relative z-10">
                {isAllZeros && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm z-10 rounded-2xl">
                    <div className="text-center">
                      <TrendingUp className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                      <p className="text-sm font-bold text-slate-400">Add tasks to see activity</p>
                    </div>
                  </div>
                )}
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.6}/>
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorInProgress" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.6}/>
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorTodo" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.6}/>
                        <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(139,92,246,0.08)" />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 'bold' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} allowDecimals={false} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)' }}
                      itemStyle={{ fontWeight: 'bold' }}
                    />
                    <Area type="monotone" dataKey="To Do" stackId="1" stroke="#F59E0B" fill="url(#colorTodo)" strokeWidth={2} activeDot={{ r: 6, strokeWidth: 0 }} />
                    <Area type="monotone" dataKey="In Progress" stackId="1" stroke="#8B5CF6" fill="url(#colorInProgress)" strokeWidth={2} activeDot={{ r: 6, strokeWidth: 0 }} />
                    <Area type="monotone" dataKey="Completed" stackId="1" stroke="#10B981" fill="url(#colorCompleted)" strokeWidth={2} activeDot={{ r: 6, strokeWidth: 0 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* TASK BREAKDOWN DONUT (40%) */}
            <div className={`${cardBase} lg:col-span-2 flex flex-col`}>
              <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-[30px] bg-emerald-500/15 group-hover:scale-150 transition-transform duration-700" />
              <h2 className="relative z-10 text-[18px] font-black text-slate-900 dark:text-white tracking-tight mb-6">Task Status</h2>
              <div className="flex-1 flex flex-col items-center justify-center relative z-10">
                {totalTasks === 0 ? (
                  <div className="text-center py-6 opacity-40">
                    <ListTodo className="w-12 h-12 mx-auto mb-2" />
                    <p className="text-sm font-bold">No tasks yet</p>
                  </div>
                ) : (
                  <>
                    <div className="h-[180px] w-full relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={80}
                            paddingAngle={4}
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', background: 'rgba(255,255,255,0.95)' }} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-[28px] font-black text-slate-900 dark:text-white tracking-tight">{completionRate}%</span>
                        <span className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">done</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3 w-full mt-4">
                       {pieData.map(d => (
                         <div key={d.name} className="flex flex-col items-center p-2 rounded-2xl bg-white/50 dark:bg-slate-800/50 border border-white/60 dark:border-slate-700/50">
                            <span className="text-[10px] font-black uppercase tracking-wider mb-1" style={{ color: d.color }}>{d.name}</span>
                            <span className="text-[18px] font-black" style={{ color: d.color }}>{d.value}</span>
                         </div>
                       ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px]">
            {/* RECENT TASKS */}
            <div className={cardBase}>
              <div className="absolute -top-10 -left-10 w-32 h-32 rounded-full blur-[40px] bg-violet-500/10 group-hover:scale-150 transition-transform duration-700" />
              <div className="relative z-10 flex items-center justify-between mb-6">
                 <div>
                   <h2 className="text-[18px] font-black text-slate-900 dark:text-white tracking-tight">Recent Tasks</h2>
                   <p className="text-[12px] font-medium text-slate-400">Your latest activity</p>
                 </div>
                 <button onClick={() => navigate('/tasks')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-50 dark:bg-violet-900/20 text-violet-600 text-[12px] font-bold border border-violet-100 dark:border-violet-800 hover:bg-violet-100 transition-colors">
                    View all <ArrowRight className="w-3.5 h-3.5" />
                 </button>
              </div>

              {recentTasks.length === 0 ? (
                <div className="relative z-10 text-center py-12 flex flex-col items-center">
                   <ListTodo className="w-12 h-12 mb-3 text-slate-300" />
                   <p className="text-sm font-bold text-slate-400 mb-4">No tasks yet</p>
                   <button onClick={() => navigate('/tasks')} className="text-sm bg-violet-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-violet-600/20 hover:-translate-y-0.5 transition-all">+ Create Task</button>
                </div>
              ) : (
                <div className="relative z-10 space-y-2">
                  {recentTasks.map(task => {
                    const isOverdue = task.deadline && isBefore(new Date(task.deadline), today) && task.status !== 'completed';
                    const isTodayTask = task.deadline === todayStr;
                    
                    return (
                      <div key={task.id} className="flex items-center gap-3 p-3 bg-white/70 dark:bg-slate-800/40 backdrop-blur-sm border border-white/60 dark:border-slate-700/50 rounded-2xl hover:shadow-md hover:border-violet-200/50 dark:hover:border-violet-800/50 hover:-translate-y-0.5 transition-all duration-300 group cursor-pointer" onClick={() => navigate(`/tasks?highlight=${task.id}`)}>
                         <button
                            onClick={(e) => { e.stopPropagation(); updateTask(task.id, { status: task.status === 'completed' ? 'todo' : 'completed' }); }}
                            className={`w-7 h-7 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all duration-300 ${
                              task.status === 'completed' ? 'bg-gray-900 border-gray-900 shadow-md' : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-gray-900'
                            }`}
                         >
                            {task.status === 'completed' && <CheckSquare className="w-3.5 h-3.5 text-white" />}
                         </button>
                         <div className="flex-1 min-w-0">
                            <p className={`text-[14px] font-bold truncate ${task.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'}`}>
                               {task.title}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                               <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                 task.priority === 'high' ? 'bg-red-100 text-red-600' : task.priority === 'medium' ? 'bg-orange-100 text-orange-600' : 'bg-emerald-100 text-emerald-600'
                               }`}>{task.priority}</span>
                               {task.deadline && (
                                  <span className={`text-[11px] font-bold ${isOverdue ? 'text-red-500' : isTodayTask ? 'text-orange-500' : 'text-slate-400'}`}>
                                     {format(parseISO(task.deadline), 'MMM d')}
                                  </span>
                               )}
                            </div>
                         </div>
                         <ChevronRight className="w-4 h-4 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* CALENDAR WIDGET */}
            <CalendarWidget 
              variant="compact" 
              className="h-full border border-white/80 dark:border-slate-800 rounded-[24px] shadow-[0_8px_25px_rgba(0,0,0,0.04)] backdrop-blur-xl bg-white/60 dark:bg-slate-900/60" 
            />
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
