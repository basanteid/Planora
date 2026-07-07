import React, { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, List, LayoutGrid, Search, Rocket } from 'lucide-react';
import { isBefore } from 'date-fns';
import { DndContext, closestCorners, DragEndEvent, DragStartEvent, DragOverlay, PointerSensor, TouchSensor, KeyboardSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { Task } from '@/types';
import { useIsMobile } from '@/hooks/use-mobile';

import { TaskModal } from '@/components/modals/TaskModal';
import { TaskDetailSheet } from '@/components/common/TaskDetailSheet';
import { TaskCard } from '@/components/common/TaskCard';
import { KanbanColumn } from '@/components/common/KanbanColumn';
import { KanbanCard } from '@/components/common/KanbanCard';

import tasksPlanningImg from '@/assets/illustrations/tasks-planning.png';
import tasksWorkingImg from '@/assets/illustrations/tasks-working.png';
import tasksCompletedImg from '@/assets/illustrations/tasks-completed.png';

export default function TasksPage() {
  const { tasks, projects, currentWorkspaceId, deleteTask, updateTask } = useStore();
  const [searchParams] = useSearchParams();
  const isMobile = useIsMobile();

  const [dialogOpen, setDialogOpen] = useState(searchParams.get('new') === 'true');
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [initialStatus, setInitialStatus] = useState<Task['status']>('todo');

  const [view, setView] = useState<'list' | 'kanban'>(() => {
    const saved = localStorage.getItem('planora-tasks-view');
    return (saved === 'kanban' || saved === 'list') ? saved : 'kanban';
  });
  const [mobileColumn, setMobileColumn] = useState<'todo' | 'in-progress' | 'completed'>('todo');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'todo' | 'in-progress' | 'completed' | 'overdue'>('all');
  const [filterProject, setFilterProject] = useState<string>('all');

  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 3 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor)
  );

  useEffect(() => { localStorage.setItem('planora-tasks-view', view); }, [view]);

  if (!currentWorkspaceId) return (
    <div className="flex flex-col items-center justify-center py-32">
      <div className="w-24 h-24 rounded-full bg-violet-100 flex items-center justify-center mb-6">
        <Rocket className="w-10 h-10 text-violet-400" />
      </div>
      <h2 className="text-xl font-bold text-gray-800">No workspace selected</h2>
      <p className="text-gray-500 mt-2">Please select a workspace from the sidebar to view tasks.</p>
    </div>
  );

  const wTasks = tasks.filter(t => t.workspaceId === currentWorkspaceId);
  const wProjects = projects.filter(p => p.workspaceId === currentWorkspaceId);

  const isTaskOverdue = (t: Task) => t.status !== 'completed' && t.deadline && isBefore(new Date(t.deadline), new Date());

  let filteredTasks = wTasks
    .filter(t => searchQuery ? t.title.toLowerCase().includes(searchQuery.toLowerCase()) : true)
    .filter(t => {
      if (filterStatus === 'all') return true;
      if (filterStatus === 'overdue') return isTaskOverdue(t);
      return t.status === filterStatus;
    })
    .filter(t => filterProject === 'all' ? true : (t.projectId || '') === filterProject);

  filteredTasks = [...filteredTasks].sort((a, b) => {
    if (!a.deadline) return 1; if (!b.deadline) return -1;
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });

  const totalTasks = wTasks.length;
  const completedCount = wTasks.filter(t => t.status === 'completed').length;
  const overdueCount = wTasks.filter(t => isTaskOverdue(t)).length;

  const todoTasks = filteredTasks.filter(t => t.status === 'todo');
  const inProgressTasks = filteredTasks.filter(t => t.status === 'in-progress');
  const completedTasks = filteredTasks.filter(t => t.status === 'completed');

  const openNew = (status: Task['status'] = 'todo') => { setEditId(null); setInitialStatus(status); setDialogOpen(true); };
  const openEdit = (id: string) => { setEditId(id); setDialogOpen(true); };

  const toggle = (id: string) => {
    const t = tasks.find(x => x.id === id)!;
    const deps = (t.dependsOn || []).map(did => tasks.find(tt => tt.id === did)).filter(Boolean);
    if (deps.some(d => d && d.status !== 'completed') && t.status !== 'completed') return;
    updateTask(id, { status: t.status === 'completed' ? 'todo' : 'completed' });
  };

  const moveTask = (taskId: string, newStatus: Task['status']) => {
    const draggedTask = tasks.find(t => t.id === taskId);
    if (draggedTask && newStatus === 'in-progress') {
      const deps = (draggedTask.dependsOn || []).map(did => tasks.find(t => t.id === did)).filter(Boolean);
      if (deps.some(d => d && d.status !== 'completed')) return;
    }
    updateTask(taskId, { status: newStatus });
  };

  const [activeDragTask, setActiveDragTask] = useState<Task | null>(null);

  const handleDragStart = (e: DragStartEvent) => {
    const task = tasks.find(t => t.id === e.active.id);
    setActiveDragTask(task || null);
    document.body.style.userSelect = 'none';
    setActiveDragId(e.active.id as string);
  };
  
  const handleDragEnd = (e: DragEndEvent) => {
    document.body.style.userSelect = '';
    const { active, over } = e;
    setActiveDragId(null);
    setActiveDragTask(null);
    if (!over) return;
    const overId = over.id as string;
    const statusMap: Record<string, Task['status']> = { 'col-todo': 'todo', 'col-in-progress': 'in-progress', 'col-completed': 'completed' };
    let newStatus: Task['status'] | undefined;
    if (statusMap[overId]) newStatus = statusMap[overId];
    else { const overTask = tasks.find(t => t.id === overId); if (overTask) newStatus = overTask.status; }
    if (newStatus && newStatus !== tasks.find(t => t.id === active.id)?.status) moveTask(active.id as string, newStatus);
  };

  const handleDragCancel = () => { document.body.style.userSelect = ''; setActiveDragId(null); setActiveDragTask(null); };

  const FilterPill = ({ label, active, onClick, count }: { label: string; active: boolean; onClick: () => void; count?: number }) => (
    <button onClick={onClick}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-bold transition-all duration-300 ${active ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-600/20 scale-105' : 'bg-white/60 backdrop-blur-md text-gray-600 hover:bg-white hover:shadow-sm border border-white/80'
        }`}>
      {label}
      {count !== undefined && count > 0 && (
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-black tracking-wider ${active ? 'bg-white/20 text-white' : 'bg-violet-100 text-violet-700'}`}>{count}</span>
      )}
    </button>
  );

  return (
    <div className="flex flex-col page-enter" style={{ height: view === 'kanban' && !isMobile ? 'calc(100vh - 120px)' : 'auto', minHeight: 'calc(100vh - 120px)' }}>
      {/* ── Global Ambient Background ───────────────── */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] right-[-5%] w-[40vw] h-[40vw] bg-violet-400/20 blur-[120px] rounded-full animate-pulse-slow mix-blend-multiply pointer-events-none" />
      </div>

      <div className="relative z-10 flex flex-col h-full gap-5">
        {/* ── Header ─────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-shrink-0 bg-white/60 backdrop-blur-2xl p-5 rounded-[24px] border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <List className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-gray-900 tracking-tight leading-none mb-1">My Tasks</h1>
              <p className="text-[13px] font-bold text-gray-500 uppercase tracking-wider">Workspace Tracker</p>
            </div>
            <Badge className="ml-2 bg-violet-100 text-violet-700 border-0 font-black text-[13px] px-3 py-1 shadow-sm">{totalTasks}</Badge>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex bg-white/80 backdrop-blur-md rounded-2xl p-1 shadow-sm border border-gray-100">
              <button onClick={() => setView('list')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${view === 'list' ? 'bg-violet-600 text-white shadow-md' : 'text-gray-500 hover:text-violet-600 hover:bg-violet-50'
                  }`}><List className="w-4 h-4" /> List</button>
              <button onClick={() => setView('kanban')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${view === 'kanban' ? 'bg-violet-600 text-white shadow-md' : 'text-gray-500 hover:text-violet-600 hover:bg-violet-50'
                  }`}><LayoutGrid className="w-4 h-4" /> Kanban</button>
            </div>
            <Button onClick={() => openNew()}
              className="bg-gray-900 hover:bg-gray-800 text-white shadow-lg shadow-gray-900/20 rounded-2xl px-6 h-11 font-bold hover:-translate-y-0.5 transition-all">
              <Plus className="w-5 h-5 mr-1.5" /> New Task
            </Button>
          </div>
        </div>

        {/* ── Filters ────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
          <FilterPill label="All" active={filterStatus === 'all'} onClick={() => setFilterStatus('all')} count={totalTasks} />
          <FilterPill label="Todo" active={filterStatus === 'todo'} onClick={() => setFilterStatus('todo')} count={wTasks.filter(t => t.status === 'todo').length} />
          <FilterPill label="In Progress" active={filterStatus === 'in-progress'} onClick={() => setFilterStatus('in-progress')} count={wTasks.filter(t => t.status === 'in-progress').length} />
          <FilterPill label="Completed" active={filterStatus === 'completed'} onClick={() => setFilterStatus('completed')} count={completedCount} />
          {overdueCount > 0 && <FilterPill label="Overdue" active={filterStatus === 'overdue'} onClick={() => setFilterStatus('overdue')} count={overdueCount} />}

          <div className="w-px h-6 bg-gray-300/50 mx-1 hidden lg:block" />

          {wProjects.length > 0 && (
            <Select value={filterProject} onValueChange={setFilterProject}>
              <SelectTrigger className="h-10 w-[160px] text-[13px] font-bold rounded-xl border-white/80 bg-white/60 backdrop-blur-md shadow-sm"><SelectValue placeholder="Project" /></SelectTrigger>
              <SelectContent className="rounded-2xl border-white/80 bg-white/95 backdrop-blur-xl shadow-xl">
                <SelectItem value="all" className="font-bold rounded-xl">All Projects</SelectItem>
                {wProjects.map(p => <SelectItem key={p.id} value={p.id} className="font-bold rounded-xl">{p.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}

          <div className="relative flex-1 min-w-[200px] max-w-sm ml-auto">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-violet-500" />
            <Input placeholder="Search tasks..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 h-10 rounded-xl border-white/80 bg-white/60 backdrop-blur-md shadow-sm text-[14px] font-bold focus:bg-white focus:ring-violet-400/30 transition-all" />
          </div>
        </div>

        {/* ════════ CONTENT ════════ */}
        {view === 'list' ? (
          <div className="bg-white/70 backdrop-blur-xl rounded-[24px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white/80 overflow-hidden flex-shrink-0 mb-8">
            {filteredTasks.length === 0 ? (
              <div className="text-center py-24">
                <div className="w-24 h-24 rounded-full bg-violet-50 flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <img src={tasksPlanningImg} alt="" className="w-16 h-16 object-contain opacity-80" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">No tasks found</h2>
                <p className="text-[15px] font-medium text-gray-500 mb-6">Create a new task to get started.</p>
                <Button onClick={() => openNew()} className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl px-8 h-12 font-bold shadow-lg shadow-violet-600/30">
                  <Plus className="w-5 h-5 mr-2" /> Create Task
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100/50">
                {filteredTasks.map(t => (
                  <TaskCard key={t.id} task={t} project={wProjects.find(p => p.id === t.projectId)}
                    onEdit={() => openEdit(t.id)} onDelete={() => deleteTask(t.id)} onToggle={() => toggle(t.id)} onClick={() => setDetailId(t.id)} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0 relative z-10 pb-4">
            {/* Mobile Tab Bar */}
            {isMobile && (
              <div className="flex bg-white/80 backdrop-blur-xl rounded-2xl p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white mb-4 flex-shrink-0">
                {[
                  { key: 'todo', label: 'Todo', count: todoTasks.length },
                  { key: 'in-progress', label: 'In Progress', count: inProgressTasks.length },
                  { key: 'completed', label: 'Done', count: completedTasks.length },
                ].map(col => (
                  <button key={col.key} onClick={() => setMobileColumn(col.key as any)}
                    className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3 sm:py-2.5 rounded-xl text-[13px] font-black transition-all duration-300 ${mobileColumn === col.key ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg' : 'text-gray-500 hover:text-violet-600 hover:bg-white/50'
                      }`}>
                    {col.label}
                    <span className={`text-[10px] px-2 py-0.5 rounded-full tracking-wider ${mobileColumn === col.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>{col.count}</span>
                  </button>
                ))}
              </div>
            )}

            <DndContext 
              sensors={sensors} 
              collisionDetection={closestCorners} 
              onDragStart={handleDragStart} 
              onDragEnd={handleDragEnd}
              onDragCancel={handleDragCancel}
            >
              {!isMobile ? (
                <div 
                  className="flex gap-6 flex-1 min-h-0" 
                  style={{ overflow: 'hidden' }}
                >
                  <KanbanColumn id="col-todo" title="To Do" tasks={todoTasks} projects={wProjects} onEdit={openEdit} onDelete={deleteTask} onToggle={toggle} isDragActive={!!activeDragId} onMove={moveTask} onQuickAdd={s => openNew(s)} onCardClick={setDetailId} isMobile={isMobile} emptyImage={tasksPlanningImg} emptyText="No tasks planned yet" />
                  <KanbanColumn id="col-in-progress" title="In Progress" tasks={inProgressTasks} projects={wProjects} onEdit={openEdit} onDelete={deleteTask} onToggle={toggle} isDragActive={!!activeDragId} onMove={moveTask} onQuickAdd={s => openNew(s)} onCardClick={setDetailId} isMobile={isMobile} emptyImage={tasksWorkingImg} emptyText="No active tasks right now" />
                  <KanbanColumn id="col-completed" title="Completed" tasks={completedTasks} projects={wProjects} onEdit={openEdit} onDelete={deleteTask} onToggle={toggle} isDragActive={!!activeDragId} onMove={moveTask} onQuickAdd={s => openNew(s)} onCardClick={setDetailId} isMobile={isMobile} emptyImage={tasksCompletedImg} emptyText="Time to finish some tasks!" />
                </div>
              ) : (
                <div className="flex-1">
                  {mobileColumn === 'todo' && <KanbanColumn id="col-todo" title="To Do" tasks={todoTasks} projects={wProjects} onEdit={openEdit} onDelete={deleteTask} onToggle={toggle} isDragActive={false} onMove={moveTask} onQuickAdd={s => openNew(s)} onCardClick={setDetailId} isMobile={isMobile} emptyImage={tasksPlanningImg} emptyText="No tasks planned yet" />}
                  {mobileColumn === 'in-progress' && <KanbanColumn id="col-in-progress" title="In Progress" tasks={inProgressTasks} projects={wProjects} onEdit={openEdit} onDelete={deleteTask} onToggle={toggle} isDragActive={false} onMove={moveTask} onQuickAdd={s => openNew(s)} onCardClick={setDetailId} isMobile={isMobile} emptyImage={tasksWorkingImg} emptyText="No active tasks right now" />}
                  {mobileColumn === 'completed' && <KanbanColumn id="col-completed" title="Completed" tasks={completedTasks} projects={wProjects} onEdit={openEdit} onDelete={deleteTask} onToggle={toggle} isDragActive={false} onMove={moveTask} onQuickAdd={s => openNew(s)} onCardClick={setDetailId} isMobile={isMobile} emptyImage={tasksCompletedImg} emptyText="Time to finish some tasks!" />}
                </div>
              )}

              <DragOverlay dropAnimation={null}>
                {activeDragTask ? (
                  <div style={{
                    boxShadow: '0 30px 60px rgba(139,92,246,0.25)',
                    borderRadius: '24px',
                    cursor: 'grabbing',
                    width: isMobile ? 'calc(100vw - 40px)' : '320px',
                    pointerEvents: 'none',
                    zIndex: 9999,
                  }}>
                    <KanbanCard 
                      task={activeDragTask} 
                      project={projects.find(p => p.id === activeDragTask.projectId)}
                      onEdit={() => { }} 
                      onDelete={() => { }} 
                      onToggle={() => { }} 
                      onMove={() => { }} 
                      onClick={() => { }} 
                      isMobile={false} 
                    />
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          </div>
        )}
      </div>

      {/* ── Modals & Sheets ──────────────────────────────── */}
      <TaskModal open={dialogOpen} onClose={() => setDialogOpen(false)} editId={editId} initialStatus={initialStatus} />
      <TaskDetailSheet taskId={detailId} onClose={() => setDetailId(null)} isMobile={isMobile} />
    </div>
  );
}
