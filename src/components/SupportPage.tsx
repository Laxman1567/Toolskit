import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Flag,
  Globe,
  Heart,
  HelpCircle,
  LogIn,
  Moon,
  MoreVertical,
  Share2,
  Sun,
  UserPlus,
  X,
} from 'lucide-react';
import { WORLD_LANGUAGES, type LangCode } from '../i18n';
import { ChaiDropLogo, XLogoIcon } from './BrandMarks';
import { AuthModal, loadAuthUser, type LocalAuthUser } from './AuthModal';

const X_PROFILE_URL = 'https://x.com/_Nachindhaa';
const CREATOR_HANDLE = '@_Nachindhaa';
const STORAGE_SUPPORTERS = 'toolskit_supporters_v1';
const STORAGE_REPORTS = 'toolskit_reports_v1';
const STORAGE_SUPPORT_LANG = 'toolskit_world_lang_v1';

interface SupporterEntry {
  id: string;
  currency: string;
  amount: number;
  name: string;
  message: string;
  monthly: boolean;
  createdAt: string;
}

const CURRENCIES = [
  { symbol: '₹', code: 'INR', presets: [900, 2500, 4500] },
  { symbol: '$', code: 'USD', presets: [10, 25, 50] },
  { symbol: '€', code: 'EUR', presets: [10, 25, 50] },
  { symbol: '£', code: 'GBP', presets: [10, 25, 50] },
];

function loadSupporters(): SupporterEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_SUPPORTERS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSupporters(entries: SupporterEntry[]) {
  try {
    localStorage.setItem(STORAGE_SUPPORTERS, JSON.stringify(entries));
  } catch {
    // ignore storage errors
  }
}

function formatTimeAgo(iso: string): string {
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

interface SupportPageProps {
  dark: boolean;
  onToggleDark: () => void;
  lang: LangCode;
  onSelectCoreLang: (lang: LangCode) => void;
}

export function SupportPage({ dark, onToggleDark, lang, onSelectCoreLang }: SupportPageProps) {
  const [supporters, setSupporters] = useState<SupporterEntry[]>(loadSupporters);
  const [currencyCode, setCurrencyCode] = useState('INR');
  const [amountInput, setAmountInput] = useState('');
  const [supporterName, setSupporterName] = useState('');
  const [message, setMessage] = useState('');
  const [monthly, setMonthly] = useState(false);
  const [showMonthlyInfo, setShowMonthlyInfo] = useState(false);
  const [formError, setFormError] = useState('');
  const [thankYouBanner, setThankYouBanner] = useState('');

  // Bottom bar state: languages, three-dots menu, report modal, auth modal
  const [selectedWorldLang, setSelectedWorldLang] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_SUPPORT_LANG) || lang || 'en';
    } catch {
      return lang || 'en';
    }
  });
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Spam or misleading content');
  const [reportDetails, setReportDetails] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState<LocalAuthUser | null>(loadAuthUser);

  const moreRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  const activeCurrency = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
  const activeLangObj =
    WORLD_LANGUAGES.find((l) => l.code === selectedWorldLang) || WORLD_LANGUAGES[0];

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 2800);
  };

  const handlePresetAdd = (delta: number) => {
    const current = Number(amountInput.replace(/,/g, '')) || 0;
    setAmountInput(String(current + delta));
    setFormError('');
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountInput.replace(/[^0-9.]/g, ''));
    if (!numeric || numeric <= 0) {
      setFormError(`Please enter an amount or pick a quick preset above.`);
      return;
    }

    const entry: SupporterEntry = {
      id: `sup_${Date.now()}`,
      currency: activeCurrency.symbol,
      amount: numeric,
      name: supporterName.trim() || user?.name || 'Anonymous supporter',
      message: message.trim(),
      monthly,
      createdAt: new Date().toISOString(),
    };

    const next = [entry, ...supporters].slice(0, 50);
    setSupporters(next);
    saveSupporters(next);
    setAmountInput('');
    setMessage('');
    setFormError('');
    setThankYouBanner(
      `Thank you, ${entry.name}! Your ${entry.currency}${entry.amount.toLocaleString()}${entry.monthly ? '/mo' : ''} note was saved locally (no real payment charged).`,
    );
  };

  const handleSelectWorldLanguage = (code: string) => {
    setSelectedWorldLang(code);
    try {
      localStorage.setItem(STORAGE_SUPPORT_LANG, code);
    } catch {
      // ignore
    }
    const found = WORLD_LANGUAGES.find((l) => l.code === code);
    if (found?.coreCode) {
      onSelectCoreLang(found.coreCode);
    }
    setLangMenuOpen(false);
    showToast(`Language set to ${found?.label || code}`);
  };

  const handleShare = async () => {
    setMoreMenuOpen(false);
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `ChaiDrop — Support ${CREATOR_HANDLE}`,
          text: `Support ${CREATOR_HANDLE} on ChaiDrop`,
          url: shareUrl,
        });
        return;
      }
    } catch {
      // fall through to clipboard
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Support page link copied to clipboard.');
    } catch {
      showToast('Could not copy link automatically.');
    }
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_REPORTS) || '[]');
      const next = [
        {
          reason: reportReason,
          details: reportDetails.trim(),
          createdAt: new Date().toISOString(),
        },
        ...(Array.isArray(existing) ? existing : []),
      ];
      localStorage.setItem(STORAGE_REPORTS, JSON.stringify(next));
    } catch {
      // ignore
    }
    setReportDetails('');
    setReportOpen(false);
    showToast('Report submitted locally. Thank you for helping keep this space safe.');
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        dark
          ? 'bg-gradient-to-b from-[#0b1220] via-[#0f172a] to-[#0b1220] text-[#f1f5f9]'
          : 'bg-gradient-to-b from-[#cbe2f2] via-[#dcebf6] to-[#e9f3fa] text-[#111827]'
      }`}
    >
      {/* Top navigation bar inspired by attached screenshot */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          dark
            ? 'bg-[#0e1525]/85 border-[#223047]'
            : 'bg-[#f4f9fd]/85 border-[#c9dbe9]'
        }`}
      >
        <div className="max-w-[1160px] mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left brand + creator handle */}
          <a
            href="?view=support"
            className="flex items-center gap-2.5 shrink-0 hover:opacity-90 transition-opacity"
          >
            <ChaiDropLogo className="h-9 w-9 rounded-lg shadow-sm" />
            <div className="leading-tight">
              <div className="font-display font-bold text-[15px] tracking-tight">
                ChaiDrop
              </div>
              <div className="text-[11px] font-medium text-[#475569] dark:text-[#94a3b8]">
                {CREATOR_HANDLE}
              </div>
            </div>
          </a>

          {/* Center tabs */}
          <nav className="flex items-center gap-6 text-sm font-semibold">
            <span className="relative py-5 text-[#1d8ce8] dark:text-sky-400">
              Home
              <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#1d8ce8] dark:bg-sky-400" />
            </span>
            <a
              href={window.location.pathname}
              className="py-5 text-[#334155] dark:text-[#cbd5e1] hover:text-[#1d8ce8] dark:hover:text-sky-300 transition-colors"
            >
              ToolsKit
            </a>
          </nav>

          {/* Right actions: Theme toggle + Login */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleDark}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#c6d6e4] dark:border-[#2a3750] bg-white/75 dark:bg-[#172133]/80 hover:bg-white dark:hover:bg-[#1f2d45] transition-colors cursor-pointer"
            >
              {dark ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-[#334155]" />}
            </button>
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#101824] dark:bg-sky-500 text-white dark:text-[#08101c] px-4 py-2 text-xs sm:text-sm font-semibold hover:opacity-90 transition-all cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{user ? user.name.split(' ')[0] : 'Log in'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main two-column support layout matching screenshot */}
      <main className="flex-1 w-full max-w-[1040px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left column: About creator & Recent supporters */}
          <section className="lg:col-span-6 rounded-3xl bg-white/95 dark:bg-[#141c2c]/95 border border-[#d6e4ef] dark:border-[#26334a] shadow-[0_18px_45px_-28px_rgba(15,23,42,0.3)] p-6 sm:p-8 space-y-6">
            <div className="space-y-4">
              <h1 className="font-display text-lg font-bold text-[#0f172a] dark:text-white">
                About {CREATOR_HANDLE}
              </h1>
              <p className="text-[15px] text-[#334155] dark:text-[#cbd5e1] leading-relaxed flex items-center gap-1.5 flex-wrap">
                <span>hey guys, thank you for the support</span>
                <Heart className="h-4 w-4 fill-rose-500 text-rose-500 inline shrink-0" />
                <Heart className="h-4 w-4 fill-rose-500 text-rose-500 inline shrink-0" />
              </p>
              <a
                href={X_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Follow ${CREATOR_HANDLE} on X`}
                className="inline-flex items-center gap-2 rounded-full border border-[#dce6ef] dark:border-[#2a3852] bg-[#f8fbfe] dark:bg-[#1a253a] px-3.5 py-2 text-xs font-semibold text-[#0f172a] dark:text-white hover:border-[#1d8ce8] dark:hover:border-sky-400 transition-colors"
              >
                <XLogoIcon className="h-4 w-4" />
                <span>{CREATOR_HANDLE}</span>
              </a>
            </div>

            <div className="h-px bg-[#e5edf5] dark:bg-[#233047]" />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#0f172a] dark:text-white">
                  Recent supporters
                </h2>
                {supporters.length > 0 && (
                  <span className="text-xs font-semibold tabular-nums text-[#64748b] dark:text-[#94a3b8]">
                    {supporters.length} total
                  </span>
                )}
              </div>

              {supporters.length === 0 ? (
                <div className="rounded-2xl bg-[#f1f6fb] dark:bg-[#1a2436] border border-[#e3edf6] dark:border-[#27354d] py-12 px-6 flex flex-col items-center justify-center text-center gap-3">
                  <Heart className="h-7 w-7 fill-[#2196f3] text-[#2196f3]" />
                  <p className="text-sm font-medium text-[#64748b] dark:text-[#94a3b8]">
                    Be the first one to support {CREATOR_HANDLE}.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[360px] overflow-y-auto tk-subtle-scroll pr-1">
                  {supporters.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-[#f4f8fc] dark:bg-[#1a2436] border border-[#e1ebf4] dark:border-[#283650] p-4 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm text-[#0f172a] dark:text-white">
                          <span className="font-semibold">{item.name}</span>{' '}
                          <span className="text-[#64748b] dark:text-[#94a3b8]">supported</span>{' '}
                          <span className="font-bold tabular-nums text-[#1d8ce8] dark:text-sky-400">
                            {item.currency}
                            {item.amount.toLocaleString()}
                            {item.monthly ? '/mo' : ''}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#64748b] dark:text-[#94a3b8] shrink-0">
                          {formatTimeAgo(item.createdAt)}
                        </span>
                      </div>
                      {item.message && (
                        <p className="text-xs leading-relaxed text-[#475569] dark:text-[#cbd5e1]">
                          “{item.message}”
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Right column: Support form card matching screenshot */}
          <section className="lg:col-span-6 rounded-3xl bg-white/95 dark:bg-[#141c2c]/95 border border-[#d6e4ef] dark:border-[#26334a] shadow-[0_18px_45px_-28px_rgba(15,23,42,0.3)] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-white">
              Support {CREATOR_HANDLE}
            </h2>

            {thankYouBanner && (
              <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 px-4 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-200 flex items-start gap-2">
                <Check className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{thankYouBanner}</span>
              </div>
            )}

            <form onSubmit={handleSupportSubmit} className="space-y-4">
              {/* Amount input + +900 / +2,500 / +4,500 presets */}
              <div className="rounded-2xl bg-[#f1f5f9] dark:bg-[#1b2538] border border-[#dfe8f0] dark:border-[#2b3a54] p-2.5 flex flex-wrap sm:flex-nowrap items-center gap-2 focus-within:ring-2 focus-within:ring-[#2196f3]/35 focus-within:border-[#2196f3]">
                <select
                  value={currencyCode}
                  onChange={(e) => setCurrencyCode(e.target.value)}
                  aria-label="Currency"
                  className="bg-transparent text-base font-bold text-[#0f172a] dark:text-white pl-2 pr-1 py-1.5 focus:outline-none cursor-pointer"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code} className="text-[#0f172a]">
                      {c.symbol}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    setFormError('');
                  }}
                  placeholder="Enter amount"
                  className="min-w-[100px] flex-1 bg-transparent text-base font-semibold tabular-nums text-[#0f172a] dark:text-white placeholder:text-[#64748b] dark:placeholder:text-[#7c8da6] focus:outline-none"
                />
                <div className="flex items-center gap-1.5 shrink-0">
                  {activeCurrency.presets.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handlePresetAdd(val)}
                      className="rounded-lg bg-white dark:bg-[#24324c] hover:bg-[#e2f0fc] dark:hover:bg-[#2e4061] border border-[#d9e4ee] dark:border-[#344666] px-2.5 py-1.5 text-xs font-bold tabular-nums text-[#0f172a] dark:text-white transition-colors cursor-pointer"
                    >
                      +{val.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name or @social */}
              <input
                type="text"
                value={supporterName}
                onChange={(e) => setSupporterName(e.target.value)}
                placeholder="Name or @yoursocial"
                className="w-full rounded-2xl bg-[#f1f5f9] dark:bg-[#1b2538] border border-[#dfe8f0] dark:border-[#2b3a54] px-4 py-3.5 text-sm text-[#0f172a] dark:text-white placeholder:text-[#64748b] dark:placeholder:text-[#7c8da6] focus:outline-none focus:ring-2 focus:ring-[#2196f3]/35 focus:border-[#2196f3]"
              />

              {/* Message */}
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Say something nice..."
                className="w-full rounded-2xl bg-[#f1f5f9] dark:bg-[#1b2538] border border-[#dfe8f0] dark:border-[#2b3a54] px-4 py-3.5 text-sm text-[#0f172a] dark:text-white placeholder:text-[#64748b] dark:placeholder:text-[#7c8da6] focus:outline-none focus:ring-2 focus:ring-[#2196f3]/35 focus:border-[#2196f3] resize-none"
              />

              {/* Make this monthly checkbox with help tooltip */}
              <div className="relative flex items-center gap-2.5">
                <input
                  id="chai-monthly"
                  type="checkbox"
                  checked={monthly}
                  onChange={(e) => setMonthly(e.target.checked)}
                  className="h-4.5 w-4.5 rounded border-[#94a3b8] accent-[#1d8ce8] cursor-pointer"
                />
                <label
                  htmlFor="chai-monthly"
                  className="text-sm font-medium text-[#1e293b] dark:text-[#cbd5e1] cursor-pointer select-none"
                >
                  Make this monthly
                </label>
                <button
                  type="button"
                  onClick={() => setShowMonthlyInfo((s) => !s)}
                  aria-label="About monthly support"
                  className="text-[#64748b] hover:text-[#1d8ce8] dark:text-[#94a3b8] dark:hover:text-sky-400 cursor-pointer"
                >
                  <HelpCircle className="h-4 w-4" />
                </button>
                {showMonthlyInfo && (
                  <div className="absolute left-0 top-7 z-20 w-72 rounded-xl border border-[#d6e4ef] dark:border-[#2c3c57] bg-white dark:bg-[#1c263a] p-3 text-xs leading-relaxed text-[#475569] dark:text-[#cbd5e1] shadow-lg">
                    Marks your note as a recurring monthly pledge inside Recent supporters. No automatic card billing occurs in this browser preview.
                  </div>
                )}
              </div>

              {formError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{formError}</p>
              )}

              <button
                type="submit"
                className="w-full rounded-full bg-[#1d8ce8] hover:bg-[#157bd1] active:scale-[0.99] text-white font-semibold py-3.5 text-base shadow-[0_10px_24px_-10px_rgba(29,140,232,0.8)] transition-all cursor-pointer"
              >
                Support
              </button>

              <p className="text-[11px] text-center text-[#64748b] dark:text-[#94a3b8]">
                ChaiDrop local showcase — entries appear instantly on the left without charging any card.
              </p>
            </form>
          </section>
        </div>
      </main>

      {/* Bottom utility bar: All languages selector on left | Login + 3-dots (Follow, Share, Report) on right */}
      <footer
        className={`mt-auto border-t ${
          dark
            ? 'bg-[#0e1525]/90 border-[#223047]'
            : 'bg-white/75 border-[#c9dbe9]'
        } backdrop-blur-md`}
      >
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          {/* Left: Full world languages dropdown */}
          <div className="flex items-center gap-3">
            <div ref={langRef} className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((o) => !o)}
                className="inline-flex items-center gap-2 rounded-full border border-[#c6d6e4] dark:border-[#2a3852] bg-white dark:bg-[#172133] px-3.5 py-2 text-xs font-semibold text-[#0f172a] dark:text-white hover:border-[#1d8ce8] transition-colors cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5 text-[#1d8ce8] dark:text-sky-400" />
                <span>{activeLangObj.native}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-65" />
              </button>
              {langMenuOpen && (
                <div className="absolute left-0 bottom-full mb-2 z-40 w-64 max-h-72 overflow-y-auto tk-subtle-scroll rounded-2xl border border-[#d0dfeb] dark:border-[#2c3b57] bg-white dark:bg-[#161f31] shadow-2xl p-1.5">
                  <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
                    Select Language ({WORLD_LANGUAGES.length})
                  </div>
                  {WORLD_LANGUAGES.map((item) => {
                    const active = item.code === selectedWorldLang;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => handleSelectWorldLanguage(item.code)}
                        className={`w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-50 dark:bg-sky-950/60 text-[#1d8ce8] dark:text-sky-300 font-semibold'
                            : 'text-[#334155] dark:text-[#cbd5e1] hover:bg-[#f1f5f9] dark:hover:bg-[#1f2b42]'
                        }`}
                      >
                        <span>
                          {item.native}{' '}
                          <span className="text-[#94a3b8] font-normal">({item.label})</span>
                        </span>
                        {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <span className="text-xs text-[#64748b] dark:text-[#94a3b8] hidden sm:inline">
              ChaiDrop · Built with ToolsKit
            </span>
          </div>

          {/* Right: Login button + Three dots (Follow, Share, Report) */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#c6d6e4] dark:border-[#2a3852] bg-white dark:bg-[#172133] px-3.5 py-2 text-xs font-semibold text-[#0f172a] dark:text-white hover:border-[#1d8ce8] transition-colors cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{user ? user.name : 'Log in / Sign up'}</span>
            </button>

            <div ref={moreRef} className="relative">
              <button
                type="button"
                onClick={() => setMoreMenuOpen((o) => !o)}
                aria-label="More options"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#c6d6e4] dark:border-[#2a3852] bg-white dark:bg-[#172133] text-[#0f172a] dark:text-white hover:border-[#1d8ce8] transition-colors cursor-pointer"
              >
                <MoreVertical className="h-4 w-4" />
              </button>

              {moreMenuOpen && (
                <div className="absolute right-0 bottom-full mb-2 z-40 w-44 rounded-2xl border border-[#d0dfeb] dark:border-[#2c3b57] bg-white dark:bg-[#161f31] shadow-2xl p-1.5 space-y-0.5">
                  <a
                    href={X_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMoreMenuOpen(false)}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#1e293b] dark:text-[#e2e8f0] hover:bg-[#f1f5f9] dark:hover:bg-[#22304a] transition-colors"
                  >
                    <UserPlus className="h-3.5 w-3.5 text-[#1d8ce8]" />
                    <span>Follow</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#1e293b] dark:text-[#e2e8f0] hover:bg-[#f1f5f9] dark:hover:bg-[#22304a] transition-colors cursor-pointer text-left"
                  >
                    <Share2 className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Share</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setReportOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer text-left"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    <span>Report</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* Report dialog */}
      {reportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
          onClick={() => setReportOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Report page"
        >
          <form
            onSubmit={handleSubmitReport}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-[#d6e4ef] dark:border-[#2a3852] bg-white dark:bg-[#141c2c] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0f172a] dark:text-white flex items-center gap-2">
                <Flag className="h-4 w-4 text-rose-500" />
                Report {CREATOR_HANDLE}
              </h3>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="p-1 text-[#64748b] hover:text-[#0f172a] dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-[#94a3b8] mb-1.5">
                Reason
              </label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full rounded-xl border border-[#d6e4ef] dark:border-[#2b3a54] bg-[#f8fafc] dark:bg-[#1b2538] px-3 py-2.5 text-sm text-[#0f172a] dark:text-white focus:outline-none"
              >
                <option>Spam or misleading content</option>
                <option>Impersonation</option>
                <option>Inappropriate content</option>
                <option>Other issue</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-[#94a3b8] mb-1.5">
                Details (optional)
              </label>
              <textarea
                rows={3}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Tell us what happened..."
                className="w-full rounded-xl border border-[#d6e4ef] dark:border-[#2b3a54] bg-[#f8fafc] dark:bg-[#1b2538] px-3.5 py-2.5 text-sm text-[#0f172a] dark:text-white placeholder:text-[#94a3b8] focus:outline-none resize-none"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="rounded-full px-4 py-2 text-xs font-semibold text-[#475569] dark:text-[#cbd5e1] hover:bg-[#f1f5f9] dark:hover:bg-[#1f2b42] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-rose-600 hover:bg-rose-700 text-white px-5 py-2 text-xs font-semibold cursor-pointer"
              >
                Submit report
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Login / Sign Up Modal with unique right-side logo */}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        user={user}
        onAuthChange={setUser}
      />

      {/* Toast confirmation */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#0f172a] dark:bg-white text-white dark:text-[#0f172a] px-4 py-2 text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
