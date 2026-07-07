import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import {
  Plus, Trash2, Edit2, CheckCircle2, Clock, Target,
  Folder, Layers, CalendarDays, ChevronRight, Zap, Flame, Star,
  CheckSquare, Circle, AlertCircle
} from 'lucide-react';
import { format, isBefore } from 'date-fns';
import type { Milestone } from '@/types';
import teamProjects from '@/assets/illustrations/team-projects.png';
import emptyProjects from '@/assets/illustrations/empty-projects.png';

// Colour palette for project cards — each index gets a unique accent
const PROJECT_THEMES = [
  { orb: 'bg-violet-500/25', watermarkColor: 'text-violet-500/8', iconBg: 'bg-violet-500', iconShadow: 'shadow-violet-500/30', border: 'border-violet-200/60', accentText: 'text-violet-600', accentBg: 'bg-violet-50' },
  { orb: 'bg-blue-500/25',   watermarkColor: 'text-blue-500/8',   iconBg: 'bg-blue-500',   iconShadow: 'shadow-blue-500/30',   border: 'border-blue-200/60',   accentText: 'text-blue-600',   accentBg: 'bg-blue-50' },
  { orb: 'bg-emerald-500/25',watermarkColor: 'text-emerald-500/8',iconBg: 'bg-emerald-500',iconShadow: 'shadow-emerald-500/30',border: 'border-emerald-200/60',accentText: 'text-emerald-600',accentBg: 'bg-emerald-50' },
  { orb: 'bg-amber-500/25',  watermarkColor: 'text-amber-500/8',  iconBg: 'bg-amber-500',  iconShadow: 'shadow-amber-500/30',  border: 'border-amber-200/60',  accentText: 'text-amber-600',  accentBg: 'bg-amber-50' },
  { orb: 'bg-rose-500/25',   watermarkColor: 'text-rose-500/8',   iconBg: 'bg-rose-500',   iconShadow: 'shadow-rose-500/30',   border: 'border-rose-200/60',   accentText: 'text-rose-600',   accentBg: 'bg-rose-50' },
  { orb: 'bg-fuchsia-500/25',watermarkColor: 'text-fuchsia-500/8',iconBg: 'bg-fuchsia-500',iconShadow: 'shadow-fuchsia-500/30',border: 'border-fuchsia-200/60',accentText: 'text-fuchsia-600',accentBg: 'bg-fuchsia-50' },
];

// Watermark icons that rotate per card
const WATERMARK_ICONS = [Folder, Layers, Star, Zap, Flame, Target];

function StatusPill({ status }: { status: string }) {
  if (status === 'active')    return <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 border border-blue-200/60"><span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse inline-block" />Active</span>;
  if (status === 'completed') return <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200/60"><CheckCircle2 className="w-3 h-3" />Completed</span>;
  return <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 border border-amber-200/60"><Clock className="w-3 h-3" />On Hold</span>;
}

function MsStatusPill({ status }: { status: string }) {
  if (status === 'completed')  return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">Done</span>;
  if (status === 'in-progress') return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">In Progress</span>;
  return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">Not Started</span>;
}

export default function ProjectsPage() {
  const { projects, currentWorkspaceId, addProject, updateProject, deleteProject, addMilestone, updateMilestone, milestones, deleteMilestone, tasks } = useStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<{ name: string; description: string; deadline: string; status: 'active' | 'completed' | 'on-hold' }>({ name: '', description: '', deadline: '', status: 'active' });

  const [msDialogOpen, setMsDialogOpen] = useState(false);
  const [msEditId, setMsEditId] = useState<string | null>(null);
  const [msProjectId, setMsProjectId] = useState<string>('');
  const [msForm, setMsForm] = useState<{ name: string; description: string; deadline: string; status: 'not-started' | 'in-progress' | 'completed' }>({ name: '', description: '', deadline: '', status: 'not-started' });

  const [detailProjectId, setDetailProjectId] = useState<string | null>(null);

  const wProjects = projects.filter(p => p.workspaceId === currentWorkspaceId);

  if (!currentWorkspaceId) return <div className="text-center py-20 text-muted-foreground">Select a workspace first</div>;

  const openNew = () => { setEditId(null); setForm({ name: '', description: '', deadline: '', status: 'active' }); setDialogOpen(true); };
  const openEdit = (id: string) => {
    const p = projects.find(x => x.id === id)!;
    setEditId(id); setForm({ name: p.name, description: p.description, deadline: p.deadline, status: p.status }); setDialogOpen(true);
  };
  const save = () => {
    if (!form.name.trim()) return;
    if (editId) updateProject(editId, { ...form });
    else addProject({ ...form, workspaceId: currentWorkspaceId! });
    setDialogOpen(false);
  };

  const openNewMs = (projectId: string) => { setMsEditId(null); setMsProjectId(projectId); setMsForm({ name: '', description: '', deadline: '', status: 'not-started' }); setMsDialogOpen(true); };
  const openEditMs = (ms: Milestone) => { setMsEditId(ms.id); setMsProjectId(ms.projectId); setMsForm({ name: ms.name, description: ms.description || '', deadline: ms.deadline || '', status: ms.status || 'not-started' }); setMsDialogOpen(true); };
  const saveMs = () => {
    if (!msForm.name.trim()) return;
    if (msEditId) updateMilestone(msEditId, msForm);
    else addMilestone({ ...msForm, projectId: msProjectId, order: milestones.filter(m => m.projectId === msProjectId).length });
    setMsDialogOpen(false);
  };

  const detailProject = detailProjectId ? projects.find(p => p.id === detailProjectId) : null;
  const detailMilestones = detailProjectId ? milestones.filter(m => m.projectId === detailProjectId) : [];
  const detailTasks = detailProjectId ? tasks.filter(t => t.projectId === detailProjectId) : [];

  return (
    <div className="space-y-6 page-enter">
      {/* ── Header ─────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">Projects</h1>
            <p className="text-[13px] font-medium text-gray-400 mt-0.5">{wProjects.length} project{wProjects.length !== 1 ? 's' : ''} in this workspace</p>
          </div>
          <img src={teamProjects} alt="Team projects" className="hidden md:block opacity-70 w-16 h-16 object-contain drop-shadow-md" />
        </div>
        <Button
          onClick={openNew}
          className="bg-gray-900 hover:bg-gray-800 text-white font-bold px-5 py-2.5 rounded-2xl shadow-lg shadow-gray-900/20 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 w-full sm:w-auto"
        >
          <Plus className="w-4 h-4 mr-2" />New Project
        </Button>
      </div>

      {/* ── Empty State ─────────────────────────── */}
      {wProjects.length === 0 ? (
        <div className="relative overflow-hidden text-center py-20 bg-white/60 backdrop-blur-xl rounded-[28px] border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col items-center">
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full blur-[60px] bg-violet-500/10" />
          <img src={emptyProjects} alt="No projects" className="mx-auto mb-6 w-44 h-44 object-contain drop-shadow-xl relative z-10" />
          <h2 className="text-xl font-black text-gray-900 dark:text-white mb-2 relative z-10">No projects yet</h2>
          <p className="text-gray-400 font-medium mb-6 max-w-sm relative z-10">Create your first project to start organising your work</p>
          <Button onClick={openNew} className="relative z-10 bg-gray-900 text-white font-bold px-6 py-3 rounded-2xl shadow-lg hover:-translate-y-0.5 transition-all">
            <Plus className="w-4 h-4 mr-2" />Create Project
          </Button>
        </div>
      ) : (
        /* ── Project Grid ────────────────────── */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 stagger-enter">
          {wProjects.map((p, i) => {
            const theme = PROJECT_THEMES[i % PROJECT_THEMES.length];
            const WatermarkIcon = WATERMARK_ICONS[i % WATERMARK_ICONS.length];
            const pTasks = tasks.filter(t => t.projectId === p.id);
            const completed = pTasks.filter(t => t.status === 'completed').length;
            const pMilestones = milestones.filter(m => m.projectId === p.id);
            const completedMs = pMilestones.filter(m => m.status === 'completed').length;
            const progress = pTasks.length > 0 ? Math.round((completed / pTasks.length) * 100) : 0;
            const isOverdue = p.deadline && p.status !== 'completed' && isBefore(new Date(p.deadline), new Date());

            return (
              <div
                key={p.id}
                onClick={() => setDetailProjectId(p.id)}
                className={`group relative bg-white/60 backdrop-blur-xl border ${theme.border} rounded-[24px] p-5 shadow-[0_8px_25px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_45px_rgba(0,0,0,0.08)] hover:-translate-y-2 transition-all duration-500 cursor-pointer overflow-hidden`}
              >
                {/* Glowing orb top-right */}
                <div className={`absolute -top-10 -right-10 w-36 h-36 rounded-full blur-[40px] ${theme.orb} transition-transform duration-700 group-hover:scale-150`} />

                {/* Massive watermark icon bottom-right */}
                <div className={`absolute -bottom-5 -right-3 ${theme.watermarkColor} transition-all duration-700 group-hover:-rotate-12 group-hover:scale-110`}>
                  <WatermarkIcon className="w-28 h-28 fill-current" />
                </div>

                <div className="relative z-10 flex flex-col h-full">
                  {/* Top row: icon + actions */}
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-[48px] h-[48px] rounded-2xl flex items-center justify-center ${theme.iconBg} text-white shadow-lg ${theme.iconShadow} transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                      <Folder className="w-[24px] h-[24px]" />
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-x-3 group-hover:translate-x-0" onClick={e => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-white/80 backdrop-blur-md shadow-sm hover:bg-white hover:shadow-md transition-all" onClick={() => openEdit(p.id)}>
                        <Edit2 className="w-3.5 h-3.5 text-gray-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-white/80 backdrop-blur-md shadow-sm hover:bg-red-50 hover:text-red-600 transition-all" onClick={() => deleteProject(p.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Status + overdue */}
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <StatusPill status={p.status} />
                    {isOverdue && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                        <AlertCircle className="w-3 h-3" />Overdue
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="text-[17px] font-black tracking-tight text-gray-900 dark:text-white leading-snug mb-1.5 group-hover:text-black transition-colors">
                    {p.name}
                  </h3>

                  {/* Description */}
                  {p.description && (
                    <p className="text-[13px] font-medium text-gray-500 line-clamp-2 mb-4 leading-relaxed">
                      {p.description}
                    </p>
                  )}

                  {/* Progress bar */}
                  {pTasks.length > 0 && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Progress</span>
                        <span className={`text-[12px] font-black ${theme.accentText}`}>{progress}%</span>
                      </div>
                      <div className="w-full bg-gray-100/80 h-[6px] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ease-out ${theme.iconBg}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Footer: stats + deadline */}
                  <div className="flex items-center justify-between pt-3 mt-auto border-t border-gray-900/5">
                    <div className="flex items-center gap-3">
                      <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-bold ${theme.accentBg} ${theme.accentText}`}>
                        <CheckSquare className="w-3 h-3" />
                        {completed}/{pTasks.length}
                      </div>
                      {pMilestones.length > 0 && (
                        <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-bold bg-gray-50 text-gray-600">
                          <Target className="w-3 h-3" />
                          {completedMs}/{pMilestones.length}
                        </div>
                      )}
                    </div>
                    {p.deadline && (
                      <div className={`inline-flex items-center gap-1 text-[11px] font-bold ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
                        <CalendarDays className="w-3 h-3" />
                        {format(new Date(p.deadline), 'MMM d')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Project Detail Dialog ───────────────── */}
      <Dialog open={!!detailProject} onOpenChange={() => setDetailProjectId(null)}>
        <DialogContent aria-describedby={undefined} className="max-w-2xl max-h-[85vh] overflow-y-auto p-0 border-none rounded-[28px] bg-white/95 backdrop-blur-xl shadow-[0_40px_80px_rgba(0,0,0,0.15)]">
          {detailProject && (() => {
            const idx = wProjects.findIndex(p => p.id === detailProject.id);
            const theme = PROJECT_THEMES[idx % PROJECT_THEMES.length];
            const WatermarkIcon = WATERMARK_ICONS[idx % WATERMARK_ICONS.length];
            const dTasks = tasks.filter(t => t.projectId === detailProject.id);
            const dCompleted = dTasks.filter(t => t.status === 'completed').length;
            const dProgress = dTasks.length > 0 ? Math.round((dCompleted / dTasks.length) * 100) : 0;
            const dMsDone = detailMilestones.filter(m => m.status === 'completed').length;

            return (
              <>
                {/* Dialog Hero Header */}
                <div className={`relative overflow-hidden rounded-t-[28px] px-8 pt-8 pb-6 ${theme.iconBg} bg-opacity-90`}
                  style={{ background: `linear-gradient(135deg, hsl(from ${theme.iconBg} h s l / 0.95), hsl(from ${theme.iconBg} h s calc(l - 15) / 0.95))` }}>
                  <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-[40px] bg-white/20" />
                  <div className="absolute -bottom-6 -right-2 text-white/10">
                    <WatermarkIcon className="w-32 h-32 fill-current" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/20">
                        <Folder className="w-6 h-6 text-white" />
                      </div>
                      <StatusPill status={detailProject.status} />
                    </div>
                    <h2 className="text-2xl font-black text-white tracking-tight mb-1">{detailProject.name}</h2>
                    {detailProject.description && (
                      <p className="text-white/70 text-[14px] font-medium leading-relaxed">{detailProject.description}</p>
                    )}
                    {detailProject.deadline && (
                      <div className="flex items-center gap-1.5 mt-3 text-white/80 text-[12px] font-bold">
                        <CalendarDays className="w-3.5 h-3.5" />
                        Due {format(new Date(detailProject.deadline), 'MMM d, yyyy')}
                      </div>
                    )}
                    {/* Progress in header */}
                    {dTasks.length > 0 && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-white/60 text-[11px] font-bold uppercase tracking-widest">Task Progress</span>
                          <span className="text-white font-black text-[13px]">{dCompleted}/{dTasks.length} done · {dProgress}%</span>
                        </div>
                        <div className="w-full bg-white/20 h-[6px] rounded-full overflow-hidden">
                          <div className="bg-white h-full rounded-full transition-all duration-1000" style={{ width: `${dProgress}%` }} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Dialog Body */}
                <div className="px-8 py-6 space-y-8">

                  {/* ── Milestones ── */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-[16px] font-black text-gray-900 flex items-center gap-2">
                          <Target className="w-4 h-4 text-violet-600" />
                          Milestones
                          {detailMilestones.length > 0 && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-600 ml-1">{dMsDone}/{detailMilestones.length}</span>
                          )}
                        </h3>
                        <p className="text-[12px] font-medium text-gray-400 mt-0.5">Key checkpoints for this project</p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => openNewMs(detailProject.id)}
                        className="bg-gray-900 hover:bg-gray-800 text-white text-[12px] font-bold px-4 py-2 h-auto rounded-xl shadow-md hover:-translate-y-0.5 transition-all"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1.5" />Add Milestone
                      </Button>
                    </div>

                    {detailMilestones.length === 0 ? (
                      <div className="text-center py-8 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50">
                        <Target className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                        <p className="text-[13px] font-bold text-gray-400">No milestones yet</p>
                        <p className="text-[12px] text-gray-300 mt-0.5">Add milestones to track project progress</p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {detailMilestones.map((ms, msIdx) => (
                          <div
                            key={ms.id}
                            className={`relative group/ms rounded-2xl border p-4 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 ${
                              ms.status === 'completed'
                                ? 'bg-emerald-50/60 border-emerald-200/60 backdrop-blur-sm'
                                : ms.status === 'in-progress'
                                ? 'bg-violet-50/60 border-violet-200/60 backdrop-blur-sm'
                                : 'bg-white/80 border-gray-200/60 backdrop-blur-sm'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              {/* Status icon */}
                              <button
                                className={`flex-shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-300 hover:scale-110 mt-0.5 ${
                                  ms.status === 'completed'
                                    ? 'bg-gray-900 border-gray-900 shadow-md'
                                    : ms.status === 'in-progress'
                                    ? 'bg-violet-500 border-violet-500 shadow-md shadow-violet-500/30'
                                    : 'border-gray-300 bg-white hover:border-gray-900'
                                }`}
                                onClick={() => {
                                  const next = ms.status === 'not-started' ? 'in-progress' : ms.status === 'in-progress' ? 'completed' : 'not-started';
                                  updateMilestone(ms.id, { status: next as any });
                                }}
                              >
                                {ms.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                                {ms.status === 'in-progress' && <div className="w-2 h-2 rounded-full bg-white animate-pulse" />}
                              </button>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                  <span className={`text-[14px] font-bold leading-snug ${ms.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                                    {ms.name}
                                  </span>
                                  <MsStatusPill status={ms.status || 'not-started'} />
                                </div>
                                {ms.description && (
                                  <p className="text-[12px] font-medium text-gray-500 leading-relaxed">{ms.description}</p>
                                )}
                                {ms.deadline && (
                                  <div className="flex items-center gap-1 mt-1 text-[11px] font-bold text-gray-400">
                                    <CalendarDays className="w-3 h-3" />
                                    {format(new Date(ms.deadline), 'MMM d, yyyy')}
                                  </div>
                                )}
                              </div>

                              {/* Actions */}
                              <div className="flex gap-1 opacity-0 group-hover/ms:opacity-100 transition-all duration-200 flex-shrink-0">
                                <Select value={ms.status || 'not-started'} onValueChange={v => updateMilestone(ms.id, { status: v as any })}>
                                  <SelectTrigger className="h-7 text-[11px] w-[110px] rounded-xl border-gray-200 bg-white/80">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="rounded-xl">
                                    <SelectItem value="not-started">Not Started</SelectItem>
                                    <SelectItem value="in-progress">In Progress</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Button variant="ghost" size="icon" className="h-7 w-7 rounded-xl hover:bg-gray-100" onClick={() => openEditMs(ms)}>
                                  <Edit2 className="w-3 h-3 text-gray-500" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-7 w-7 rounded-xl hover:bg-red-50 text-red-500" onClick={() => deleteMilestone(ms.id)}>
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* ── Tasks ── */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-[16px] font-black text-gray-900 flex items-center gap-2">
                          <CheckSquare className="w-4 h-4 text-gray-600" />
                          Tasks
                          {detailTasks.length > 0 && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 ml-1">{dCompleted}/{detailTasks.length}</span>
                          )}
                        </h3>
                        <p className="text-[12px] font-medium text-gray-400 mt-0.5">All tasks assigned to this project</p>
                      </div>
                    </div>

                    {detailTasks.length === 0 ? (
                      <div className="text-center py-8 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50">
                        <CheckSquare className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                        <p className="text-[13px] font-bold text-gray-400">No tasks for this project</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {detailTasks.map(task => (
                          <div
                            key={task.id}
                            className="flex items-center gap-3 p-3.5 bg-white/80 backdrop-blur-sm border border-gray-200/60 rounded-2xl hover:shadow-md hover:-translate-y-0.5 hover:border-violet-200/50 transition-all duration-300 group/task"
                          >
                            <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                              task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-orange-500' : 'bg-emerald-500'
                            }`} />
                            <div className="flex-1 min-w-0">
                              <span className={`text-[14px] font-bold ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                                {task.title}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                task.priority === 'high' ? 'bg-red-100 text-red-700' :
                                task.priority === 'medium' ? 'bg-orange-100 text-orange-700' :
                                'bg-emerald-100 text-emerald-700'
                              }`}>
                                {task.priority}
                              </span>
                              {task.status === 'completed'
                                ? <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                : task.status === 'in-progress'
                                ? <div className="w-4 h-4 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
                                : <Circle className="w-4 h-4 text-gray-300" />
                              }
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* ── Project Create/Edit Dialog ───────────── */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent aria-describedby={undefined} className="rounded-[24px] border-none shadow-[0_30px_60px_rgba(0,0,0,0.12)] bg-white/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-[18px] font-black text-gray-900 tracking-tight">
              {editId ? 'Edit Project' : 'New Project'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-1">
            <div>
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Project Name</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="My Awesome Project" className="rounded-xl border-gray-200 focus:border-violet-400" />
            </div>
            <div>
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Description</Label>
              <Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="What's this project about?" className="rounded-xl border-gray-200 focus:border-violet-400 resize-none" rows={3} />
            </div>
            <div>
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Deadline</Label>
              <Input type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} className="rounded-xl border-gray-200 focus:border-violet-400" />
            </div>
            <div>
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Status</Label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v as any })}>
                <SelectTrigger className="rounded-xl border-gray-200"><SelectValue /></SelectTrigger>
                <SelectContent className="rounded-xl"><SelectItem value="active">Active</SelectItem><SelectItem value="on-hold">On Hold</SelectItem><SelectItem value="completed">Completed</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button variant="ghost" onClick={() => setDialogOpen(false)} className="rounded-xl font-bold">Cancel</Button>
            <Button onClick={save} className="bg-gray-900 hover:bg-gray-800 text-white font-bold px-6 rounded-xl shadow-lg hover:-translate-y-0.5 transition-all">
              {editId ? 'Save Changes' : 'Create Project'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Milestone Create/Edit Dialog ─────────── */}
      <Dialog open={msDialogOpen} onOpenChange={setMsDialogOpen}>
        <DialogContent aria-describedby={undefined} className="rounded-[24px] border-none shadow-[0_30px_60px_rgba(0,0,0,0.12)] bg-white/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-[18px] font-black text-gray-900 tracking-tight flex items-center gap-2">
              <Target className="w-5 h-5 text-violet-600" />
              {msEditId ? 'Edit Milestone' : 'New Milestone'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-1">
            <div>
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Title</Label>
              <Input value={msForm.name} onChange={e => setMsForm({ ...msForm, name: e.target.value })} placeholder="Milestone title" className="rounded-xl border-gray-200 focus:border-violet-400" />
            </div>
            <div>
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Description</Label>
              <Textarea value={msForm.description} onChange={e => setMsForm({ ...msForm, description: e.target.value })} placeholder="Optional details..." className="rounded-xl border-gray-200 focus:border-violet-400 resize-none" rows={2} />
            </div>
            <div>
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Deadline</Label>
              <Input type="date" value={msForm.deadline} onChange={e => setMsForm({ ...msForm, deadline: e.target.value })} className="rounded-xl border-gray-200 focus:border-violet-400" />
            </div>
            <div>
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Status</Label>
              <Select value={msForm.status} onValueChange={v => setMsForm({ ...msForm, status: v as any })}>
                <SelectTrigger className="rounded-xl border-gray-200"><SelectValue /></SelectTrigger>
                <SelectContent className="rounded-xl"><SelectItem value="not-started">Not Started</SelectItem><SelectItem value="in-progress">In Progress</SelectItem><SelectItem value="completed">Completed</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button variant="ghost" onClick={() => setMsDialogOpen(false)} className="rounded-xl font-bold">Cancel</Button>
            <Button onClick={saveMs} className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-6 rounded-xl shadow-lg shadow-violet-600/20 hover:-translate-y-0.5 transition-all">
              {msEditId ? 'Save Changes' : 'Add Milestone'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
