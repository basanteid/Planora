import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { PlanoraLogo } from '@/components/common/PlanoraLogo';
import registerIllustration from '@/assets/illustrations/register-welcome.png';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Rocket, Layers, Target } from 'lucide-react';

const benefits = [
  { icon: Rocket, title: 'Launch Instantly', desc: 'Get started with a free workspace in seconds' },
  { icon: Layers, title: 'Unlimited Projects', desc: 'Organize everything with no limits' },
  { icon: Target, title: 'Hit Your Goals', desc: 'Track progress and celebrate every win' },
];

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; confirmPw?: string; general?: string }>({});
  const { register, currentUser } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) navigate('/onboarding', { replace: true });
  }, [currentUser, navigate]);

  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    if (!name.trim()) newErrors.name = 'Please enter your name';
    if (!email.trim()) newErrors.email = 'Please enter a valid email address';
    else if (!validateEmail(email)) newErrors.email = 'Please enter a valid email address';
    if (password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (password !== confirmPw) newErrors.confirmPw = 'Passwords do not match';
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    if (register(name, email, password)) {
      navigate('/onboarding');
    } else {
      setErrors({ general: 'An account with this email already exists' });
    }
  };

  if (currentUser) return null;

  // Password strength
  const pwStrength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const pwStrengthLabel = ['', 'Weak', 'Good', 'Strong'];
  const pwStrengthColor = ['', 'bg-red-500', 'bg-amber-500', 'bg-emerald-500'];

  return (
    <div className="min-h-screen flex bg-slate-50 relative overflow-hidden">
      {/* ── Global Ambient ───────────────── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-15%] left-[-10%] w-[55vw] h-[55vw] bg-indigo-400/20 blur-[150px] rounded-full animate-pulse-slow mix-blend-multiply" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[45vw] h-[45vw] bg-violet-400/20 blur-[130px] rounded-full animate-pulse-slow mix-blend-multiply" style={{ animationDelay: '2s' }} />
      </div>

      {/* ── Right Form Panel (shown first on mobile) ─── */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-16 relative z-10 order-2 lg:order-1">
        <div className="w-full max-w-[480px]">
          {/* Mobile Logo */}
          <div className="lg:hidden mb-10 flex justify-center">
            <PlanoraLogo size={40} showWordmark />
          </div>

          {/* Form Card */}
          <div className="bg-white/70 backdrop-blur-2xl border border-white/80 rounded-[32px] p-8 lg:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.06)]">
            <div className="mb-8">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-2">Create account</h1>
              <p className="text-[15px] font-medium text-gray-500">Join Planora — it's completely free</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {errors.general && (
                <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 text-[14px] font-bold py-3 px-4 rounded-2xl animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-[11px] font-black">!</span>
                  </div>
                  {errors.general}
                </div>
              )}

              {/* Name */}
              <div className="space-y-2">
                <Label className="text-[12px] font-black text-gray-500 uppercase tracking-widest ml-1">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-violet-500" />
                  <Input
                    value={name}
                    onChange={e => { setName(e.target.value); setErrors(prev => ({ ...prev, name: undefined, general: undefined })); }}
                    placeholder="John Doe"
                    className={`h-14 pl-12 rounded-2xl border-gray-200 bg-white/80 text-[15px] font-bold text-gray-800 focus:bg-white focus:border-violet-400 focus:ring-violet-400/20 shadow-sm transition-all ${errors.name ? 'border-red-400 ring-2 ring-red-400/20' : ''}`}
                  />
                </div>
                {errors.name && <p className="text-red-500 text-[12px] font-bold ml-1 animate-in fade-in duration-200">{errors.name}</p>}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label className="text-[12px] font-black text-gray-500 uppercase tracking-widest ml-1">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-violet-500" />
                  <Input
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setErrors(prev => ({ ...prev, email: undefined, general: undefined })); }}
                    placeholder="you@example.com"
                    className={`h-14 pl-12 rounded-2xl border-gray-200 bg-white/80 text-[15px] font-bold text-gray-800 focus:bg-white focus:border-violet-400 focus:ring-violet-400/20 shadow-sm transition-all ${errors.email ? 'border-red-400 ring-2 ring-red-400/20' : ''}`}
                  />
                </div>
                {errors.email && <p className="text-red-500 text-[12px] font-bold ml-1 animate-in fade-in duration-200">{errors.email}</p>}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label className="text-[12px] font-black text-gray-500 uppercase tracking-widest ml-1">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-violet-500" />
                  <Input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={e => { setPassword(e.target.value); setErrors(prev => ({ ...prev, password: undefined })); }}
                    placeholder="Min. 8 characters"
                    className={`h-14 pl-12 pr-12 rounded-2xl border-gray-200 bg-white/80 text-[15px] font-bold text-gray-800 focus:bg-white focus:border-violet-400 focus:ring-violet-400/20 shadow-sm transition-all ${errors.password ? 'border-red-400 ring-2 ring-red-400/20' : ''}`}
                  />
                  <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-violet-600 transition-colors" onClick={() => setShowPw(!showPw)}>
                    {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {/* Password Strength Bar */}
                {password.length > 0 && (
                  <div className="space-y-1">
                    <div className="flex gap-1">
                      {[1, 2, 3].map(level => (
                        <div key={level} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${pwStrength >= level ? pwStrengthColor[pwStrength] : 'bg-gray-200'}`} />
                      ))}
                    </div>
                    <p className={`text-[11px] font-black ml-1 ${pwStrength === 1 ? 'text-red-500' : pwStrength === 2 ? 'text-amber-500' : 'text-emerald-600'}`}>
                      {pwStrengthLabel[pwStrength]} password
                    </p>
                  </div>
                )}
                {errors.password && <p className="text-red-500 text-[12px] font-bold ml-1 animate-in fade-in duration-200">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label className="text-[12px] font-black text-gray-500 uppercase tracking-widest ml-1">Confirm Password</Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-violet-500" />
                  <Input
                    type={showConfirmPw ? 'text' : 'password'}
                    value={confirmPw}
                    onChange={e => { setConfirmPw(e.target.value); setErrors(prev => ({ ...prev, confirmPw: undefined })); }}
                    placeholder="Repeat your password"
                    className={`h-14 pl-12 pr-12 rounded-2xl border-gray-200 bg-white/80 text-[15px] font-bold text-gray-800 focus:bg-white focus:border-violet-400 focus:ring-violet-400/20 shadow-sm transition-all ${errors.confirmPw ? 'border-red-400 ring-2 ring-red-400/20' : (confirmPw && confirmPw === password ? 'border-emerald-400 ring-2 ring-emerald-400/20' : '')}`}
                  />
                  <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-violet-600 transition-colors" onClick={() => setShowConfirmPw(!showConfirmPw)}>
                    {showConfirmPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPw && <p className="text-red-500 text-[12px] font-bold ml-1 animate-in fade-in duration-200">{errors.confirmPw}</p>}
                {confirmPw && confirmPw === password && (
                  <p className="text-emerald-600 text-[12px] font-black ml-1 animate-in fade-in duration-200">✓ Passwords match</p>
                )}
              </div>

              {/* Submit */}
              <Button
                type="submit"
                className="w-full h-14 rounded-2xl text-[16px] font-black text-white shadow-[0_10px_30px_rgba(124,58,237,0.3)] hover:shadow-[0_15px_40px_rgba(124,58,237,0.4)] hover:-translate-y-1 transition-all duration-300 gap-2 mt-2"
                style={{ background: 'linear-gradient(135deg, hsl(263,75%,52%), hsl(250,85%,42%))' }}
              >
                Create my account <ArrowRight className="w-5 h-5" />
              </Button>

              <p className="text-[14px] font-medium text-center text-gray-500">
                Already have an account?{' '}
                <Link to="/login" className="text-violet-600 font-black hover:text-violet-700 hover:underline transition-colors">
                  Sign in →
                </Link>
              </p>
            </form>
          </div>

          <p className="text-center text-[12px] font-bold text-gray-400 mt-6">
            By creating an account, you agree to our{' '}
            <span className="text-gray-600 underline cursor-pointer">Terms</span> and{' '}
            <span className="text-gray-600 underline cursor-pointer">Privacy Policy</span>
          </p>
        </div>
      </div>

      {/* ── Left Showcase Panel ─────────── */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[42%] relative overflow-hidden flex-col justify-between p-12 z-10 order-2"
        style={{ background: 'linear-gradient(145deg, hsl(250,85%,48%) 0%, hsl(263,75%,40%) 55%, hsl(263,83%,28%) 100%)' }}>
        
        {/* Orbs */}
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-white/10 blur-[80px] rounded-full -translate-y-1/3 -translate-x-1/3" />
        <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-white/10 blur-[70px] rounded-full translate-y-1/3 translate-x-1/3" />

        {/* Logo */}
        <div className="relative z-10">
          <PlanoraLogo size={44} className="[&_span]:!text-white" showWordmark />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-white/20 blur-3xl rounded-full scale-75" />
            <img src={registerIllustration} alt="Register" className="relative z-10 w-72 h-72 object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.25)] animate-float" />
          </div>
          <h2 className="text-3xl xl:text-4xl font-black text-white mb-3 tracking-tight">Start for free.</h2>
          <p className="text-white/70 text-[16px] font-medium max-w-xs leading-relaxed">Join thousands of teams already using Planora to get more done.</p>
        </div>

        {/* Feature Cards */}
        <div className="relative z-10 space-y-3">
          {benefits.map(b => (
            <div key={b.title} className="flex items-center gap-4 bg-white/10 backdrop-blur-xl rounded-2xl px-5 py-4 border border-white/20 hover:-translate-y-0.5 transition-transform duration-300">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shadow-inner">
                <b.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white font-black text-[14px]">{b.title}</p>
                <p className="text-white/60 text-[12px] font-medium mt-0.5">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
