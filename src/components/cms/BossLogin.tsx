import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, KeyRound, Mail, ArrowRight, Sparkles, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { cmsStore, type CMSUser } from '../../lib/cmsStore';

interface BossLoginProps {
  onLoginSuccess: (user: CMSUser) => void;
}

export const BossLogin: React.FC<BossLoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    try {
      // 1. Try PHP API login endpoint first
      const res = await fetch('/api/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: cleanPassword })
      });
      const data = await res.json();

      if (data.success && data.user) {
        cmsStore.setUser(data.user);
        onLoginSuccess(data.user);
        return;
      }
    } catch (err) {
      // Background PHP offline fallback
    }

    // 2. Master Admin Credential Check
    if (cleanEmail === 'boss2006@email.com' && cleanPassword === '8333035340') {
      const adminUser: CMSUser = {
        email: 'boss2006@email.com',
        name: 'Master Boss Admin',
        role: 'admin'
      };
      cmsStore.setUser(adminUser);
      onLoginSuccess(adminUser);
      setLoading(false);
      return;
    }

    // 3. Team Member Account & Strict Password Check
    const team = cmsStore.getTeamMembers();
    const foundMember = team.find(t => t.email.toLowerCase() === cleanEmail);
    if (foundMember) {
      // Match exact created password for this user account
      if (foundMember.password && foundMember.password === cleanPassword) {
        cmsStore.setUser(foundMember);
        onLoginSuccess(foundMember);
        setLoading(false);
        return;
      } else {
        setError('Incorrect password for this user account.');
        setLoading(false);
        return;
      }
    }

    setError('Invalid email or password credentials.');
    setLoading(false);
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden select-none font-sans">
      {/* Cyber Grid Background */}
      <div className="absolute inset-0 grid-mesh opacity-10 pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md bg-slate-900/90 border border-emerald-500/30 rounded-3xl p-8 shadow-[0_0_60px_rgba(16,185,129,0.15)] backdrop-blur-2xl relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-[2px] mb-4 shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-emerald-400" />
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <h1 className="text-xl font-black uppercase tracking-widest text-emerald-400 font-mono">
              SECRET CMS PORTAL
            </h1>
            <Sparkles className="w-4 h-4 text-emerald-400 animate-spin" style={{ animationDuration: '8s' }} />
          </div>
          <p className="text-xs font-mono text-slate-400">
            Authentication Required • Master &amp; Team Access
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-mono flex items-center gap-2.5"
          >
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400 mb-2">
              Admin / Editor Email:
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@pixels.com"
                className="w-full bg-slate-950/80 border border-slate-800 focus:border-emerald-500 rounded-2xl py-3 pl-10 pr-4 text-xs font-mono text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400 mb-2">
              Master Password / PIN:
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full bg-slate-950/80 border border-slate-800 focus:border-emerald-500 rounded-2xl py-3 pl-10 pr-10 text-xs font-mono text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                title={showPassword ? 'Hide Password' : 'Show Password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-mono font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all duration-300 cursor-pointer transform hover:-translate-y-0.5"
          >
            <span>{loading ? 'Authenticating...' : 'Enter Secret CMS Dashboard'}</span>
            <ArrowRight size={15} />
          </button>
        </form>

        {/* Footer Note */}
        <div className="mt-8 pt-6 border-t border-slate-800/60 text-center">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
            © 2026 PIXEL'S &amp; PORTFOLIO'S // CONFIDENTIAL CMS
          </span>
        </div>
      </motion.div>
    </div>
  );
};
