import { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import type { UserAccount } from '../types';
import { GUEST_ACCOUNT, setActiveSession, signInAccount, signUpAccount } from '../lib/auth';
import { BrandLogo } from './BrandLogo';

interface AuthViewProps {
  onAuthenticated: (account: UserAccount) => void;
  initialMode?: 'signin' | 'signup';
  onClose?: () => void;
}

export function AuthView({ onAuthenticated, initialMode = 'signin', onClose }: AuthViewProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleTitle, setRoleTitle] = useState('Software Engineer');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res =
      mode === 'signup'
        ? await signUpAccount(name, email, password, roleTitle)
        : await signInAccount(email, password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    if (res.account) {
      onAuthenticated(res.account);
    }
  };

  const handleGuest = () => {
    setActiveSession(GUEST_ACCOUNT);
    onAuthenticated(GUEST_ACCOUNT);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden" style={{ background: 'var(--bg-canvas)' }}>
      {/* Ambient background glow */}
      <div
        className="pointer-events-none absolute top-[-18%] left-[12%] w-[520px] h-[520px] rounded-full opacity-20 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #2563EB, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute bottom-[-16%] right-[10%] w-[480px] h-[480px] rounded-full opacity-20 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #7C3AED, transparent 70%)' }}
      />

      <div className="relative w-full max-w-[920px] grid grid-cols-1 md:grid-cols-12 rounded-3xl overflow-hidden glass-panel animate-float-in">
        {/* Left Brand Showcase */}
        <div className="md:col-span-5 p-8 flex flex-col justify-between hero-cobalt-banner text-white">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <BrandLogo size={38} />
              <div>
                <div className="text-lg font-bold tracking-tight leading-none">InSync</div>
                <div className="text-[11px] text-sky-200/80 font-mono mt-1">AI Meeting Copilot</div>
              </div>
            </div>

            <div className="space-y-3 pt-4">
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight m-0" style={{ color: '#FDE68A' }}>
                Your private edge in every live call.
              </h1>
              <p className="text-xs sm:text-sm text-blue-100/85 leading-relaxed m-0">
                Real-time microphone STT, live tab-audio level monitor, Visual Answers with Mermaid diagrams, floating overlay HUD, and keyword-based local search — zero bots in the call.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-8">
            <div className="flex items-center gap-2 text-xs text-sky-100/90">
              <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
              PBKDF2-HMAC-SHA256 (210k rounds) local profile separation
            </div>
            <div className="flex items-center gap-2 text-xs text-sky-100/90">
              <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
              localStorage separates browser workspaces — not encrypted at rest
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-center" style={{ background: 'var(--bg-header)' }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold m-0">
                {mode === 'signin' ? 'Sign in to My InSync' : 'Create your local account'}
              </h2>
              <p className="text-xs mt-1 m-0" style={{ color: 'var(--text-muted)' }}>
                {mode === 'signin'
                  ? 'Access your personal meetings, resume context, and API keys.'
                  : 'Takes 5 seconds. Zero cloud tracking or credit card required.'}
              </p>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="text-xs px-2.5 py-1 rounded-lg border cursor-pointer hover:bg-white/10"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                Back
              </button>
            )}
          </div>

          {/* Mode Toggle Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-xl border mb-5" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => { setMode('signin'); setError(null); }}
              className="py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              style={{
                background: mode === 'signin' ? 'var(--bg-elevated)' : 'transparent',
                color: mode === 'signin' ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setError(null); }}
              className="py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              style={{
                background: mode === 'signup' ? 'var(--bg-elevated)' : 'transparent',
                color: mode === 'signup' ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>Full Name</span>
                  <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}>
                    <User className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full bg-transparent text-xs focus:outline-none"
                      style={{ color: 'var(--text-primary)' }}
                    />
                  </div>
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>Role / Title</span>
                  <input
                    type="text"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    placeholder="Senior Engineer"
                    className="w-full px-3 py-2.5 rounded-xl border text-xs focus:outline-none"
                    style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                  />
                </label>
              </div>
            )}

            <label className="block space-y-1">
              <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>Email Address</span>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}>
                <Mail className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full bg-transparent text-xs focus:outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
              </div>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>Password</span>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}>
                <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full bg-transparent text-xs focus:outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="p-0.5 cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {showPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </label>

            {error && (
              <div className="text-xs px-3 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="start-pill-btn w-full py-2.5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-60"
            >
              {submitting ? 'Authenticating…' : mode === 'signin' ? 'Sign In' : 'Create Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="relative my-5 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t" style={{ borderColor: 'var(--border-subtle)' }} />
            </div>
            <span className="relative px-3 text-[11px]" style={{ background: 'var(--bg-header)', color: 'var(--text-muted)' }}>
              or try instantly
            </span>
          </div>

          <button
            type="button"
            onClick={handleGuest}
            className="w-full py-2.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors hover:bg-white/10"
            style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
          >
            Continue as Guest Explorer (Demo Workspace)
          </button>
        </div>
      </div>
    </div>
  );
}
