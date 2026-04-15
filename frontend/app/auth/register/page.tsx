'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { setToken } from '@/lib/auth';
import toast from 'react-hot-toast';
import { Zap, Mail, Lock, User, Phone, Eye, EyeOff, ArrowRight, CheckCircle } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '', first_name: '', last_name: '', phone: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password || !form.first_name || !form.last_name) {
      toast.error('Please fill all required fields'); return;
    }
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await authApi.register(form);
      const loginRes = await authApi.login(form.email, form.password);
      setToken(loginRes.data.access_token);
      toast.success('Account created! Welcome to NAMA Supply Training.');
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const benefits = ['Free access to featured courses', 'Earn verified certificates', 'Track your progress', 'Access job opportunities'];

  return (
    <div className="min-h-screen bg-[#020817] bg-grid flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-1/4 -left-40 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 -right-40 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl" />

      <div className="w-full max-w-4xl relative z-10 grid lg:grid-cols-2 gap-8 items-center">
        {/* Left panel */}
        <div className="hidden lg:block">
          <Link href="/" className="inline-flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary-gradient flex items-center justify-center glow-blue">
              <Zap size={20} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">NAMA Supply</p>
              <p className="text-sky-400 text-xs">Training Platform</p>
            </div>
          </Link>
          <h1 className="text-3xl font-bold text-white mb-4">
            Start Your Journey in <span className="text-gradient-blue">Energy Sector</span>
          </h1>
          <p className="text-white/60 mb-8 leading-relaxed">
            Join thousands of professionals who have advanced their careers through NAMA Supply's
            certified training programs in Oman's electricity and energy sector.
          </p>
          <div className="space-y-4">
            {benefits.map(b => (
              <div key={b} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                  <CheckCircle size={14} className="text-emerald-400" />
                </div>
                <span className="text-white/70 text-sm">{b}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Form panel */}
        <div>
          <div className="lg:hidden text-center mb-6">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-primary-gradient flex items-center justify-center">
                <Zap size={16} className="text-white" />
              </div>
              <span className="font-bold text-white text-sm">NAMA Supply Training</span>
            </Link>
          </div>

          <div className="glass-card p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-1">Create Account</h2>
              <p className="text-white/50 text-sm">Free to join — no credit card required</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-white/60 text-xs mb-2 block">First Name *</label>
                  <div className="relative">
                    <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                    <input
                      type="text" placeholder="Ahmed"
                      value={form.first_name}
                      onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))}
                      className="input-glass pl-9 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-white/60 text-xs mb-2 block">Last Name *</label>
                  <div className="relative">
                    <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                    <input
                      type="text" placeholder="Al-Rashdi"
                      value={form.last_name}
                      onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))}
                      className="input-glass pl-9 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-white/60 text-xs mb-2 block">Email Address *</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type="email" placeholder="ahmed@example.com"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    className="input-glass pl-9 text-sm"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label className="text-white/60 text-xs mb-2 block">Phone Number</label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type="tel" placeholder="+968 9xxx xxxx"
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    className="input-glass pl-9 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-white/60 text-xs mb-2 block">Password *</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    placeholder="Min. 8 characters"
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    className="input-glass pl-9 pr-10 text-sm"
                    autoComplete="new-password"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <p className="text-white/30 text-xs">
                By creating an account you agree to our{' '}
                <span className="text-sky-400 cursor-pointer">Terms of Service</span> and{' '}
                <span className="text-sky-400 cursor-pointer">Privacy Policy</span>.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <><span>Create Free Account</span><ArrowRight size={18} /></>
                )}
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-white/10 text-center">
              <p className="text-white/50 text-sm">
                Already have an account?{' '}
                <Link href="/auth/login" className="text-sky-400 hover:text-sky-300 font-medium transition-colors">
                  Sign In
                </Link>
              </p>
            </div>
          </div>

          <p className="text-center text-white/30 text-xs mt-4">
            <Link href="/" className="hover:text-white/60 transition-colors">← Back to Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
