import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PlanoraLogo } from '@/components/common/PlanoraLogo';
import onboardingTeam from '@/assets/illustrations/onboarding-team.png';
import onboardingWorkflow from '@/assets/illustrations/onboarding-workflow.png';
import onboardingBuild from '@/assets/illustrations/onboarding-build.png';
import { ArrowRight, ArrowLeft, BookOpen, Briefcase, Code, Users, Sparkles, FolderKanban, CheckSquare, BookMarked, Handshake, Crosshair, Rocket } from 'lucide-react';
import { cn } from '@/lib/utils';

const ROLES = [
  { value: 'student', label: 'Student', desc: 'Courses, assignments & exams', icon: BookOpen, color: 'text-blue-500', bg: 'bg-blue-50', activeBg: 'bg-blue-500' },
  { value: 'freelancer', label: 'Freelancer', desc: 'Clients, projects & invoices', icon: Briefcase, color: 'text-emerald-500', bg: 'bg-emerald-50', activeBg: 'bg-emerald-500' },
  { value: 'developer', label: 'Developer', desc: 'Sprints, repos & code reviews', icon: Code, color: 'text-violet-500', bg: 'bg-violet-50', activeBg: 'bg-violet-500' },
  { value: 'team', label: 'Team Member', desc: 'Collaborate on goals together', icon: Users, color: 'text-amber-500', bg: 'bg-amber-50', activeBg: 'bg-amber-500' },
  { value: 'other', label: 'Something else', desc: 'A flexible workspace for you', icon: Sparkles, color: 'text-rose-500', bg: 'bg-rose-50', activeBg: 'bg-rose-500' },
];

const USE_CASES = [
  { value: 'projects', label: 'Managing Projects', desc: 'Plan & track multi-step work', icon: FolderKanban, color: 'text-violet-500', bg: 'bg-violet-50' },
  { value: 'tasks', label: 'Tracking Tasks', desc: 'Daily to-dos and personal work', icon: CheckSquare, color: 'text-blue-500', bg: 'bg-blue-50' },
  { value: 'study', label: 'Study Planning', desc: 'Notes, subjects & deadlines', icon: BookMarked, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { value: 'clients', label: 'Client Management', desc: 'Deliverables & billing tracking', icon: Handshake, color: 'text-amber-500', bg: 'bg-amber-50' },
  { value: 'all', label: 'All of the above', desc: 'I want to do everything!', icon: Crosshair, color: 'text-rose-500', bg: 'bg-rose-50' },
];

const WORKSPACE_TEMPLATES: Record<string, { type: string; description: string }> = {
  student: { type: 'Study', description: 'Organized for courses, assignments, and exam prep' },
  freelancer: { type: 'Freelance', description: 'Track clients, projects, and deliverables' },
  developer: { type: 'Development', description: 'Manage tasks, sprints, and code reviews' },
  team: { type: 'Business', description: 'Collaborate on projects with deadlines and milestones' },
  other: { type: 'Personal', description: 'A flexible workspace for anything you need' },
};

const STEP_META = [
  { num: 1, label: 'Your Role', desc: 'Tell us about yourself' },
  { num: 2, label: 'Use Case', desc: 'How will you use Planora?' },
  { num: 3, label: 'Workspace', desc: 'Create your first space' },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('');
  const [useCase, setUseCase] = useState('');
  const [wsName, setWsName] = useState('');
  const [wsDescription, setWsDescription] = useState('');
  const { addWorkspace, currentUser } = useStore();
  const navigate = useNavigate();

  const template = WORKSPACE_TEMPLATES[role] || WORKSPACE_TEMPLATES.other;

  const handleFinish = () => {
    if (!wsName.trim()) return;
    addWorkspace({ name: wsName, description: wsDescription || template.description, type: template.type, goals: '' });
    navigate('/dashboard');
  };

  const goToStep3 = () => {
    if (useCase) {
      setWsName(`${currentUser?.name?.split(' ')[0] || 'My'}'s ${template.type} Workspace`);
      setWsDescription(template.description);
      setStep(3);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden flex flex-col">
      {/* ── Ambient Background ─────────────── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[50vw] h-[50vw] bg-violet-400/20 blur-[120px] rounded-full animate-pulse-slow mix-blend-multiply" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[40vw] h-[40vw] bg-indigo-400/20 blur-[120px] rounded-full animate-pulse-slow mix-blend-multiply" style={{ animationDelay: '2s' }} />
      </div>

      {/* ── Top Bar ────────────────────────── */}
      <div className="relative z-10 flex items-center justify-between px-6 sm:px-12 py-6">
        <PlanoraLogo size={32} showWordmark />
        <button
          onClick={() => navigate('/workspaces')}
          className="text-[13px] font-bold text-gray-500 hover:text-gray-900 hover:bg-white/80 border border-transparent hover:border-gray-200 px-4 py-2 rounded-xl transition-all duration-300"
        >
          Skip for now →
        </button>
      </div>

      {/* ── Step Progress ───────────────────── */}
      <div className="relative z-10 flex justify-center px-6 pb-8">
        <div className="flex items-center gap-2 bg-white/60 backdrop-blur-xl border border-white/80 rounded-2xl px-6 py-4 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          {STEP_META.map((s, i) => (
            <React.Fragment key={s.num}>
              <div className="flex items-center gap-2.5">
                <div className={cn(
                  'w-9 h-9 rounded-xl flex items-center justify-center font-black text-[14px] transition-all duration-500',
                  step > s.num ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30' :
                  step === s.num ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/30 scale-110' :
                  'bg-gray-100 text-gray-400'
                )}>
                  {step > s.num ? '✓' : s.num}
                </div>
                <div className="hidden sm:block">
                  <p className={cn('text-[13px] font-black leading-none mb-0.5', step === s.num ? 'text-gray-900' : 'text-gray-400')}>{s.label}</p>
                  <p className="text-[11px] font-medium text-gray-400">{s.desc}</p>
                </div>
              </div>
              {i < STEP_META.length - 1 && (
                <div className={cn('w-12 h-[2px] rounded-full transition-all duration-500', step > s.num ? 'bg-emerald-400' : 'bg-gray-200')} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* ── Main Card ──────────────────────── */}
      <div className="relative z-10 flex-1 flex items-start justify-center px-4 pb-12">
        <div className="w-full max-w-2xl">
          <div className="bg-white/70 backdrop-blur-2xl border border-white/80 rounded-[32px] shadow-[0_20px_60px_rgba(0,0,0,0.06)] overflow-hidden">

            {/* ── STEP 1: Role ─────────────── */}
            {step === 1 && (
              <div className="p-8 sm:p-10">
                <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
                  <div className="flex-1 text-center md:text-left">
                    <div className="inline-flex items-center gap-2 bg-violet-50 text-violet-700 text-[12px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-violet-100 mb-4">
                      Step 1 of 3
                    </div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-2">Welcome to Planora! 🎉</h1>
                    <p className="text-[15px] font-medium text-gray-500">What describes you best? We'll personalize your experience.</p>
                  </div>
                  <img src={onboardingTeam} alt="Diverse team" className="hidden md:block w-36 h-36 object-contain drop-shadow-xl" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ROLES.map(r => {
                    const Icon = r.icon;
                    const isActive = role === r.value;
                    return (
                      <button
                        key={r.value}
                        onClick={() => setRole(r.value)}
                        className={cn(
                          'flex items-center gap-4 px-5 py-4 rounded-2xl border-2 text-left transition-all duration-300 group',
                          isActive
                            ? 'border-violet-500 bg-violet-50 shadow-[0_8px_20px_rgba(124,58,237,0.12)] scale-[1.02]'
                            : 'border-white bg-white/60 hover:border-gray-200 hover:bg-white hover:shadow-sm'
                        )}
                      >
                        <div className={cn(
                          'w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all duration-300 shadow-sm',
                          isActive ? 'bg-violet-500 shadow-violet-500/30 scale-110' : `${r.bg} group-hover:scale-105`
                        )}>
                          <Icon className={cn('w-6 h-6', isActive ? 'text-white' : r.color)} />
                        </div>
                        <div>
                          <p className={cn('text-[15px] font-black leading-none mb-1', isActive ? 'text-violet-900' : 'text-gray-900')}>{r.label}</p>
                          <p className="text-[12px] font-medium text-gray-500">{r.desc}</p>
                        </div>
                        {isActive && (
                          <div className="ml-auto w-6 h-6 rounded-full bg-violet-500 flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-[12px] font-black">✓</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end mt-8">
                  <Button
                    onClick={() => role && setStep(2)}
                    disabled={!role}
                    className="h-13 px-8 rounded-2xl font-black text-[15px] bg-gray-900 hover:bg-gray-800 text-white shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-40 disabled:translate-y-0 gap-2"
                  >
                    Continue <ArrowRight className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            )}

            {/* ── STEP 2: Use Case ─────────── */}
            {step === 2 && (
              <div className="p-8 sm:p-10">
                <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
                  <div className="flex-1 text-center md:text-left">
                    <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-[12px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-indigo-100 mb-4">
                      Step 2 of 3
                    </div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-2">How will you use Planora?</h1>
                    <p className="text-[15px] font-medium text-gray-500">Pick your primary workflow — you can always change this later.</p>
                  </div>
                  <img src={onboardingWorkflow} alt="Workflow" className="hidden md:block w-36 h-36 object-contain drop-shadow-xl" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {USE_CASES.map(u => {
                    const Icon = u.icon;
                    const isActive = useCase === u.value;
                    return (
                      <button
                        key={u.value}
                        onClick={() => setUseCase(u.value)}
                        className={cn(
                          'flex items-center gap-4 px-5 py-4 rounded-2xl border-2 text-left transition-all duration-300 group',
                          isActive
                            ? 'border-indigo-500 bg-indigo-50 shadow-[0_8px_20px_rgba(99,102,241,0.12)] scale-[1.02]'
                            : 'border-white bg-white/60 hover:border-gray-200 hover:bg-white hover:shadow-sm'
                        )}
                      >
                        <div className={cn(
                          'w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all duration-300 shadow-sm',
                          isActive ? 'bg-indigo-500 shadow-indigo-500/30 scale-110' : `${u.bg} group-hover:scale-105`
                        )}>
                          <Icon className={cn('w-6 h-6', isActive ? 'text-white' : u.color)} />
                        </div>
                        <div>
                          <p className={cn('text-[15px] font-black leading-none mb-1', isActive ? 'text-indigo-900' : 'text-gray-900')}>{u.label}</p>
                          <p className="text-[12px] font-medium text-gray-500">{u.desc}</p>
                        </div>
                        {isActive && (
                          <div className="ml-auto w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-[12px] font-black">✓</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between mt-8">
                  <Button variant="ghost" onClick={() => setStep(1)} className="h-12 px-5 rounded-2xl font-bold text-gray-500 hover:bg-white hover:text-gray-900 border border-transparent hover:border-gray-200 transition-all gap-2">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                  <Button
                    onClick={goToStep3}
                    disabled={!useCase}
                    className="h-12 px-8 rounded-2xl font-black text-[15px] bg-gray-900 hover:bg-gray-800 text-white shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-40 disabled:translate-y-0 gap-2"
                  >
                    Continue <ArrowRight className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            )}

            {/* ── STEP 3: Create Workspace ──── */}
            {step === 3 && (
              <div className="p-8 sm:p-10">
                <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
                  <div className="flex-1 text-center md:text-left">
                    <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 text-[12px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-emerald-100 mb-4">
                      Step 3 of 3 — Last one!
                    </div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-2">Create your first workspace</h1>
                    <p className="text-[15px] font-medium text-gray-500">Pre-filled based on your choices. Feel free to customize it!</p>
                  </div>
                  <img src={onboardingBuild} alt="Building workspace" className="hidden md:block w-36 h-36 object-contain drop-shadow-xl" />
                </div>

                {/* Workspace Preview Card */}
                <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-100 rounded-2xl p-5 mb-6 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/25 flex-shrink-0">
                    <Rocket className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <p className="text-[11px] font-black text-violet-600 uppercase tracking-widest mb-1">Your workspace template</p>
                    <p className="text-[16px] font-black text-gray-900">{template.type} Workspace</p>
                    <p className="text-[13px] font-medium text-gray-500 mt-0.5">{template.description}</p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-[12px] font-black text-gray-500 uppercase tracking-widest ml-1">Workspace Name</Label>
                    <Input
                      value={wsName}
                      onChange={e => setWsName(e.target.value)}
                      placeholder="e.g. My Study Hub"
                      className="h-14 rounded-2xl border-gray-200 bg-white/80 text-[15px] font-bold text-gray-800 focus:bg-white focus:border-violet-400 focus:ring-violet-400/20 shadow-sm transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[12px] font-black text-gray-500 uppercase tracking-widest ml-1">Description <span className="text-gray-400 normal-case font-medium">(optional)</span></Label>
                    <Textarea
                      value={wsDescription}
                      onChange={e => setWsDescription(e.target.value)}
                      placeholder="What will you track in this workspace?"
                      rows={3}
                      className="rounded-2xl border-gray-200 bg-white/80 text-[14px] font-medium text-gray-700 focus:bg-white focus:border-violet-400 focus:ring-violet-400/20 shadow-sm transition-all resize-none p-4"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between mt-8">
                  <Button variant="ghost" onClick={() => setStep(2)} className="h-12 px-5 rounded-2xl font-bold text-gray-500 hover:bg-white hover:text-gray-900 border border-transparent hover:border-gray-200 transition-all gap-2">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                  <Button
                    onClick={handleFinish}
                    disabled={!wsName.trim()}
                    className="h-12 px-8 rounded-2xl font-black text-[16px] text-white shadow-[0_10px_30px_rgba(124,58,237,0.3)] hover:shadow-[0_15px_40px_rgba(124,58,237,0.4)] hover:-translate-y-1 transition-all duration-300 disabled:opacity-40 disabled:translate-y-0 gap-2"
                    style={{ background: 'linear-gradient(135deg, hsl(263,75%,52%), hsl(250,85%,42%))' }}
                  >
                    Launch Workspace 🚀
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Motivational Footer */}
          <p className="text-center text-[13px] font-bold text-gray-400 mt-6">
            {step === 1 && '✨ Over 10,000 people use Planora every day'}
            {step === 2 && '🎯 Tailor-made for your exact workflow'}
            {step === 3 && '🔓 Your workspace is ready in seconds'}
          </p>
        </div>
      </div>
    </div>
  );
}
