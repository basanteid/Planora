import React, { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { useNavigate, useParams } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PlanoraLogo } from '@/components/common/PlanoraLogo';
import { Briefcase, Code, BookOpen, Building2, Target, FolderKanban, CheckSquare, Layers, ArrowLeft, Save, Rocket } from 'lucide-react';
import { cn } from '@/lib/utils';

const workspaceTypes = [
  { value: 'Freelance', icon: Briefcase, label: 'Freelance', color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { value: 'Development', icon: Code, label: 'Development', color: 'text-blue-500', bg: 'bg-blue-50' },
  { value: 'Study', icon: BookOpen, label: 'Study', color: 'text-amber-500', bg: 'bg-amber-50' },
  { value: 'Business', icon: Building2, label: 'Business', color: 'text-violet-500', bg: 'bg-violet-50' },
  { value: 'Personal', icon: Target, label: 'Personal', color: 'text-rose-500', bg: 'bg-rose-50' },
];

const accentColors = [
  '#6366F1', '#8B5CF6', '#3B82F6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#EC4899',
];

export default function EditWorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const { workspaces, updateWorkspace } = useStore();
  const navigate = useNavigate();
  const ws = workspaces.find(w => w.id === id);
  const [form, setForm] = useState({ name: '', description: '', type: '', goals: '', color: '#8B5CF6' });

  useEffect(() => {
    if (ws) {
      setForm({ name: ws.name, description: ws.description || '', type: ws.type || '', goals: ws.goals || '', color: (ws as any).color || '#8B5CF6' });
    }
  }, [ws]);

  if (!ws) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center p-8 bg-white/60 backdrop-blur-xl border border-white/80 rounded-[32px] shadow-lg">
          <p className="text-gray-500 font-bold mb-6 text-lg">Workspace not found</p>
          <Button onClick={() => navigate('/workspaces')} className="rounded-2xl font-bold px-6">Back to Workspaces</Button>
        </div>
      </div>
    );
  }

  const save = () => {
    if (!form.name.trim()) return;
    updateWorkspace(id!, form);
    navigate('/workspaces');
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 page-enter relative overflow-hidden">
      {/* ── Global Ambient Background ───────────────── */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[50vw] h-[50vw] bg-blue-400/20 blur-[120px] rounded-full animate-pulse-slow mix-blend-multiply" />
      </div>

      {/* ── Left Panel (Showcase) ──────────────────── */}
      <div className="hidden md:flex md:w-[45%] lg:w-[40%] bg-gradient-to-br from-indigo-600 to-blue-500 p-12 flex-col justify-between relative overflow-hidden shadow-2xl z-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 blur-[60px] rounded-full -translate-y-1/4 translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/10 blur-[60px] rounded-full translate-y-1/4 -translate-x-1/4 pointer-events-none" />
        
        {/* Massive Watermark */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none">
          <Rocket className="w-96 h-96 text-white" />
        </div>

        <div className="relative z-10">
          <PlanoraLogo size={42} showWordmark />
          <h1 className="text-white text-4xl lg:text-5xl font-black mt-12 mb-4 tracking-tight leading-tight">
            Refine your <br/> <span className="text-blue-200">digital space.</span>
          </h1>
          <p className="text-white/70 text-lg font-medium max-w-sm">
            Update your workspace preferences to perfectly match your current workflow.
          </p>
        </div>

        <div className="relative z-10 mt-auto">
          <div className="space-y-6">
            {[
              { icon: FolderKanban, label: 'Manage Projects', desc: 'Keep related projects together in one hub.' },
              { icon: CheckSquare, label: 'Track Tasks', desc: 'Dedicated kanban boards and task lists.' },
              { icon: Layers, label: 'Total Isolation', desc: 'Zero clutter from other areas of your life.' },
            ].map(f => (
              <div key={f.label} className="flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 transition-transform hover:-translate-y-1 duration-300">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center shadow-inner">
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-white font-bold text-[15px]">{f.label}</p>
                  <p className="text-white/60 text-[12px] font-medium mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Panel (Form) ─────────────────────── */}
      <div className="flex-1 p-6 md:p-12 lg:p-16 flex flex-col overflow-y-auto relative z-10 sidebar-scroll">
        <div className="md:hidden mb-8">
          <PlanoraLogo size={32} showWordmark />
        </div>

        <Button variant="ghost" className="self-start mb-8 gap-2 text-gray-500 font-bold hover:bg-white hover:text-gray-900 rounded-xl" onClick={() => navigate('/workspaces')}>
          <ArrowLeft className="w-4 h-4" /> Back to Workspaces
        </Button>

        <div className="max-w-xl mx-auto w-full flex-1">
          <div className="mb-10 text-center md:text-left">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Edit Workspace</h2>
            <p className="text-[14px] font-medium text-gray-500 mt-2">Update the details for <strong>{ws.name}</strong>.</p>
          </div>

          <div className="space-y-8 bg-white/60 backdrop-blur-xl border border-white/80 rounded-[32px] p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            
            {/* ── Name */}
            <div className="space-y-2 group">
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider ml-1">Workspace Name</Label>
              <Input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Acme Corp Projects"
                className="h-14 rounded-2xl border-gray-200 bg-white/80 focus:bg-white focus:border-blue-400 focus:ring-blue-400/20 text-[16px] font-bold shadow-sm transition-all"
              />
            </div>

            {/* ── Type Selector */}
            <div className="space-y-3">
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider ml-1">Workspace Type</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {workspaceTypes.map(t => {
                  const Icon = t.icon;
                  const isActive = form.type === t.value;
                  return (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setForm({ ...form, type: t.value })}
                      className={cn(
                        'flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all duration-300',
                        isActive
                          ? `border-${t.color.split('-')[1]}-500 ${t.bg} shadow-md scale-105`
                          : 'border-white bg-white/80 hover:bg-white hover:border-gray-200 hover:shadow-sm'
                      )}
                    >
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
                        isActive ? "bg-white shadow-sm" : t.bg
                      )}>
                        <Icon className={cn("w-5 h-5", t.color)} />
                      </div>
                      <span className={cn("text-[13px] font-bold", isActive ? 'text-gray-900' : 'text-gray-500')}>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── Description */}
            <div className="space-y-2">
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider ml-1">Description <span className="text-gray-400 lowercase normal-case text-[10px] font-medium">(optional)</span></Label>
              <Textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="What is the primary focus of this workspace?"
                className="min-h-[100px] rounded-2xl border-gray-200 bg-white/80 focus:bg-white focus:border-blue-400 focus:ring-blue-400/20 text-[14px] font-medium shadow-sm transition-all resize-none p-4"
              />
            </div>

            {/* ── Color Picker */}
            <div className="space-y-3">
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider ml-1">Accent Color</Label>
              <div className="flex flex-wrap gap-4 bg-white/50 p-4 rounded-2xl border border-gray-100">
                {accentColors.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setForm({ ...form, color: c })}
                    className={cn(
                      'w-10 h-10 rounded-xl transition-all duration-300 relative overflow-hidden',
                      form.color === c ? 'scale-110 shadow-lg ring-2 ring-offset-2 ring-blue-500' : 'hover:scale-105 shadow-sm hover:shadow-md'
                    )}
                    style={{ backgroundColor: c }}
                  >
                    {/* Inner highlight */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent" />
                  </button>
                ))}
              </div>
            </div>
            
            <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-4">
              <Button
                onClick={save}
                className="flex-1 h-14 rounded-2xl text-[16px] font-black bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-90 text-white shadow-[0_10px_20px_rgba(59,130,246,0.3)] hover:-translate-y-1 transition-all duration-300"
              >
                <Save className="w-5 h-5 mr-2" />
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
