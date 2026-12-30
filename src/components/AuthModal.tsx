import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, User, X, CheckCircle2, LogOut } from 'lucide-react';
import { ToolsKitUniqueEmblem, XLogoIcon } from './BrandMarks';

export interface LocalAuthUser {
  name: string;
  email: string;
  provider: 'email' | 'google' | 'facebook' | 'twitter';
  signedInAt: string;
}

export const STORAGE_AUTH_USER = 'toolskit_user_v1';

export function loadAuthUser(): LocalAuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_AUTH_USER);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.email === 'string' && typeof parsed.name === 'string') {
      return parsed as LocalAuthUser;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAuthUser(user: LocalAuthUser | null) {
  try {
    if (user) localStorage.setItem(STORAGE_AUTH_USER, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_AUTH_USER);
  } catch {
    // ignore storage errors
  }
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="#1877F2" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  user: LocalAuthUser | null;
  onAuthChange: (user: LocalAuthUser | null) => void;
  initialMode?: 'login' | 'signup';
}

export function AuthModal({
  open,
  onClose,
  user,
  onAuthChange,
  initialMode = 'login',
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (!open) return null;

  const completeSignIn = (nextUser: LocalAuthUser) => {
    saveAuthUser(nextUser);
    onAuthChange(nextUser);
    setError('');
    setNotice(mode === 'signup' ? 'Account created locally.' : 'Signed in locally.');
    setTimeout(() => {
      setNotice('');
      onClose();
    }, 650);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'signup' && fullName.trim().length < 2) {
      setError('Enter your name to create an account.');
      return;
    }
    const derivedName =
      mode === 'signup'
        ? fullName.trim()
        : cleanEmail.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    completeSignIn({
      name: derivedName,
      email: cleanEmail,
      provider: 'email',
      signedInAt: new Date().toISOString(),
    });
  };

  const handleSocial = (provider: 'google' | 'facebook' | 'twitter') => {
    const labelMap = {
      google: { name: 'Google Member', email: 'member@gmail.example' },
      facebook: { name: 'Facebook Member', email: 'member@facebook.example' },
      twitter: { name: 'X Member', email: '@member' },
    };
    completeSignIn({
      name: labelMap[provider].name,
      email: labelMap[provider].email,
      provider,
      signedInAt: new Date().toISOString(),
    });
  };

  const handleSignOut = () => {
    saveAuthUser(null);
    onAuthChange(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={user ? 'Account' : mode === 'login' ? 'Log in' : 'Sign up'}
    >
      <div
        className="relative w-full max-w-[880px] overflow-hidden rounded-3xl border border-[#d6dce5] dark:border-[#2a3142] bg-white dark:bg-[#141822] shadow-2xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/80 dark:bg-[#1e2433]/80 text-[#334155] dark:text-[#cbd5e1] border border-[#dce3ec] dark:border-[#2e3648] hover:bg-[#f1f5f9] dark:hover:bg-[#2a3245] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left column: Form or active account */}
        <div className="md:col-span-7 p-6 sm:p-9 flex flex-col justify-center">
          {user ? (
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                <CheckCircle2 className="h-4 w-4" />
                Active Profile
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0f172a] dark:text-white">
                  {user.name}
                </h2>
                <p className="text-sm text-[#64748b] dark:text-[#94a3b8] mt-1">
                  {user.email} · via {user.provider === 'twitter' ? 'X (Twitter)' : user.provider}
                </p>
              </div>
              <p className="text-xs leading-relaxed text-[#64748b] dark:text-[#94a3b8] rounded-xl bg-[#f4f7fb] dark:bg-[#1c2230] p-3.5 border border-[#e2e8f0] dark:border-[#293142]">
                This profile is stored locally in your browser so you can preview logged-in states across ToolsKit and ChaiDrop without connecting external servers.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-sm font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0f172a] dark:text-white">
                  {mode === 'login' ? 'Welcome back' : 'Create your account'}
                </h2>
                <p className="text-sm text-[#64748b] dark:text-[#94a3b8] mt-1.5">
                  {mode === 'login'
                    ? 'Sign in to ToolsKit & ChaiDrop using email or a social account.'
                    : 'Join in seconds to save your support notes and preferences.'}
                </p>
              </div>

              {/* Social buttons */}
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSocial('google')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d6dce5] dark:border-[#2b3344] bg-white dark:bg-[#1a1f2c] px-3 py-2.5 text-xs sm:text-sm font-medium text-[#1e293b] dark:text-[#e2e8f0] hover:bg-[#f4f7fb] dark:hover:bg-[#232a3b] hover:border-[#94a3b8] dark:hover:border-[#475569] transition-all cursor-pointer"
                >
                  <GoogleIcon />
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSocial('facebook')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d6dce5] dark:border-[#2b3344] bg-white dark:bg-[#1a1f2c] px-3 py-2.5 text-xs sm:text-sm font-medium text-[#1e293b] dark:text-[#e2e8f0] hover:bg-[#f4f7fb] dark:hover:bg-[#232a3b] hover:border-[#94a3b8] dark:hover:border-[#475569] transition-all cursor-pointer"
                >
                  <FacebookIcon />
                  <span>Facebook</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSocial('twitter')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d6dce5] dark:border-[#2b3344] bg-white dark:bg-[#1a1f2c] px-3 py-2.5 text-xs sm:text-sm font-medium text-[#1e293b] dark:text-[#e2e8f0] hover:bg-[#f4f7fb] dark:hover:bg-[#232a3b] hover:border-[#94a3b8] dark:hover:border-[#475569] transition-all cursor-pointer"
                >
                  <XLogoIcon className="h-3.5 w-3.5" />
                  <span>Twitter</span>
                </button>
              </div>

              <div className="flex items-center gap-3 text-xs text-[#94a3b8]">
                <div className="h-px flex-1 bg-[#e2e8f0] dark:bg-[#262d3d]" />
                <span>or continue with email</span>
                <div className="h-px flex-1 bg-[#e2e8f0] dark:bg-[#262d3d]" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
                {mode === 'signup' && (
                  <div>
                    <label className="block text-xs font-medium text-[#475569] dark:text-[#94a3b8] mb-1">
                      Full name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94a3b8]" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name or @handle"
                        className="w-full rounded-xl border border-[#d6dce5] dark:border-[#2c3445] bg-[#f8fafc] dark:bg-[#191f2d] pl-10 pr-3.5 py-2.5 text-sm text-[#0f172a] dark:text-white placeholder:text-[#94a3b8] focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#475569] dark:text-[#94a3b8] mb-1">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94a3b8]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#d6dce5] dark:border-[#2c3445] bg-[#f8fafc] dark:bg-[#191f2d] pl-10 pr-3.5 py-2.5 text-sm text-[#0f172a] dark:text-white placeholder:text-[#94a3b8] focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#475569] dark:text-[#94a3b8] mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94a3b8]" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full rounded-xl border border-[#d6dce5] dark:border-[#2c3445] bg-[#f8fafc] dark:bg-[#191f2d] pl-10 pr-10 py-2.5 text-sm text-[#0f172a] dark:text-white placeholder:text-[#94a3b8] focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((s) => !s)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#475569] dark:hover:text-white cursor-pointer"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
                )}
                {notice && (
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#1d8ce8] hover:bg-[#157bd1] active:scale-[0.99] text-white font-semibold py-2.5 text-sm shadow-md shadow-sky-500/20 transition-all cursor-pointer"
                >
                  {mode === 'login' ? 'Log in with Email' : 'Sign up'}
                </button>
              </form>

              <p className="text-sm text-center text-[#64748b] dark:text-[#94a3b8]">
                {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode((m) => (m === 'login' ? 'signup' : 'login'));
                    setError('');
                  }}
                  className="font-semibold text-[#1d8ce8] dark:text-sky-400 hover:underline cursor-pointer"
                >
                  {mode === 'login' ? 'Sign up' : 'Log in'}
                </button>
              </p>

              <p className="text-[11px] text-center text-[#94a3b8]">
                Local preview mode — profiles stay saved inside your browser only.
              </p>
            </div>
          )}
        </div>

        {/* Right column: Unique custom geometric ToolsKit logo showcase */}
        <div className="md:col-span-5 relative overflow-hidden bg-gradient-to-br from-[#0b1320] via-[#10203a] to-[#0a2a38] p-8 flex flex-col items-center justify-center text-center text-white min-h-[260px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(148,163,184,0.45) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />
          <div className="relative z-10 flex flex-col items-center gap-4">
            <ToolsKitUniqueEmblem className="h-44 w-44 drop-shadow-[0_18px_35px_rgba(56,189,248,0.28)]" />
            <div className="space-y-1.5">
              <div className="font-display text-2xl font-bold tracking-tight">
                ToolsKit
              </div>
              <p className="text-xs text-sky-200/80 max-w-[230px] leading-relaxed">
                839 private browser utilities & creator hub built by @_Nachindhaa.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
