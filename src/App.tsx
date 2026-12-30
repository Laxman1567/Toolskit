import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  Coffee,
  Eye,
  Globe,
  Moon,
  Search,
  Settings,
  Star,
  Sun,
  X,
} from 'lucide-react';
import {
  ALL_EXTRACTED_LINKS,
  CATEGORIES,
  CATEGORY_MAP,
  GROUPS,
  GROUP_MAP,
  TOOLS,
  TOOL_MAP,
} from './data/localkitCatalog';
import { BUILT_IN_TOOL_IDS, hasBuiltInTool } from './components/tools/toolRegistry';
import { ToolView } from './components/ToolView';
import { LinkIndexView } from './components/LinkIndexView';
import { GroupLogo, ToolLogo } from './components/ToolIcon';
import { SettingsModal, type AppSettings } from './components/SettingsModal';
import { LANGUAGES, TRANSLATIONS, type LangCode } from './i18n';

type ViewMode = 'catalog' | 'live' | 'links' | 'favorites';

const STORAGE_FAVS = 'toolskit_favorites_v1';
const STORAGE_RECENTS = 'toolskit_recents_v1';
const STORAGE_THEME = 'toolskit_theme_v1';
const STORAGE_LANG = 'toolskit_lang_v1';
const STORAGE_SETTINGS = 'toolskit_settings_v1';
const STORAGE_VISITS = 'toolskit_visit_count_v1';
const SESSION_VISITED = 'toolskit_session_visited_v1';
const CATALOG_PAGE_SIZE = 48;
const X_PROFILE_URL = 'https://x.com/_Nachindhaa';

const DEFAULT_SETTINGS: AppSettings = {
  accent: 'emerald',
  showDots: true,
  compactCards: false,
  showDescriptions: true,
};

function loadStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function XLogoIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function ToolsKitLogo() {
  return (
    <svg viewBox="0 0 36 36" width="28" height="28" aria-hidden="true" className="shrink-0">
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx="9"
        fill="var(--tk-accent)"
        stroke="#0b0e11"
        strokeWidth="2.2"
      />
      <path
        d="M10.5 12h15M18 12v13"
        fill="none"
        stroke="var(--tk-accent-text)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24.5" cy="22.5" r="2.7" fill="var(--tk-accent-text)" />
    </svg>
  );
}

export default function App() {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });
  const [lang, setLang] = useState<LangCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG) as LangCode | null;
      return saved && TRANSLATIONS[saved] ? saved : 'en';
    } catch {
      return 'en';
    }
  });
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const [view, setView] = useState<ViewMode>('catalog');
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [selectedSubcat, setSelectedSubcat] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [catalogPage, setCatalogPage] = useState(1);
  const [favorites, setFavorites] = useState<string[]>(() => loadStringArray(STORAGE_FAVS));
  const [recents, setRecents] = useState<string[]>(() => loadStringArray(STORAGE_RECENTS));
  const [visitCount, setVisitCount] = useState<number>(1);
  const searchRef = useRef<HTMLInputElement>(null);
  const langBoxRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const resultsPaneRef = useRef<HTMLElement>(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_VISITS) || '0');
      const base = Number.isFinite(saved) && saved >= 0 ? Math.floor(saved) : 0;
      if (!sessionStorage.getItem(SESSION_VISITED)) {
        const next = base + 1;
        localStorage.setItem(STORAGE_VISITS, String(next));
        sessionStorage.setItem(SESSION_VISITED, '1');
        setVisitCount(next);
      } else {
        setVisitCount(Math.max(1, base));
      }
    } catch {
      setVisitCount(1);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (dark) root.classList.add('dark');
    else root.classList.remove('dark');
    root.setAttribute('data-accent', settings.accent);
    try {
      localStorage.setItem(STORAGE_THEME, dark ? 'dark' : 'light');
    } catch {
      // ignore storage failure
    }
  }, [dark, settings.accent]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAVS, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RECENTS, JSON.stringify(recents));
    } catch {
      // ignore
    }
  }, [recents]);

  // Close language dropdown on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (langBoxRef.current && !langBoxRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  // Global '/' search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangOpen(false);
        setSettingsOpen(false);
      }
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        if (searchRef.current) {
          e.preventDefault();
          searchRef.current.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const groupCounts = useMemo(() => {
    const map: Record<string, number> = {};
    TOOLS.forEach((tool) => {
      map[tool.groupId] = (map[tool.groupId] || 0) + 1;
    });
    return map;
  }, []);

  const groupLiveCounts = useMemo(() => {
    const map: Record<string, number> = {};
    TOOLS.forEach((tool) => {
      if (hasBuiltInTool(tool.id)) map[tool.groupId] = (map[tool.groupId] || 0) + 1;
    });
    return map;
  }, []);

  const availableSubcats = useMemo(() => {
    if (selectedGroup === 'all') return [];
    return CATEGORIES.filter((c) => c.groupId === selectedGroup);
  }, [selectedGroup]);

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      if (view === 'live' && !hasBuiltInTool(tool.id)) return false;
      if (view === 'favorites' && !favorites.includes(tool.id)) return false;
      if (view !== 'favorites') {
        if (selectedGroup !== 'all' && tool.groupId !== selectedGroup) return false;
        if (selectedSubcat !== 'all' && tool.categoryId !== selectedSubcat) return false;
      }
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.id.toLowerCase().includes(q) ||
        (GROUP_MAP[tool.groupId]?.name.toLowerCase().includes(q) ?? false) ||
        (CATEGORY_MAP[tool.categoryId]?.name.toLowerCase().includes(q) ?? false)
      );
    }).sort((a, b) => {
      const aLive = hasBuiltInTool(a.id) ? 0 : 1;
      const bLive = hasBuiltInTool(b.id) ? 0 : 1;
      if (aLive !== bLive) return aLive - bLive;
      return a.name.localeCompare(b.name);
    });
  }, [view, selectedGroup, selectedSubcat, search, favorites]);

  const showGrouped = view !== 'favorites' && selectedGroup === 'all';

  const groupedSections = useMemo(() => {
    if (!showGrouped) return [];
    return GROUPS.map((group) => ({
      group,
      tools: filteredTools.filter((tool) => tool.groupId === group.id),
    })).filter((sec) => sec.tools.length > 0);
  }, [showGrouped, filteredTools]);

  const totalPages = Math.max(1, Math.ceil(filteredTools.length / CATALOG_PAGE_SIZE));
  const safePage = Math.min(catalogPage, totalPages);
  const pageTools = filteredTools.slice(
    (safePage - 1) * CATALOG_PAGE_SIZE,
    safePage * CATALOG_PAGE_SIZE
  );

  const openTool = (id: string) => {
    if (!TOOL_MAP[id]) return;
    setSelectedToolId(id);
    setRecents((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 12));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]
    );
  };

  const switchView = (next: ViewMode) => {
    setView(next);
    setSelectedToolId(null);
    setCatalogPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectGroup = (groupId: string) => {
    setSelectedGroup(groupId);
    setSelectedSubcat('all');
    setCatalogPage(1);
    if (resultsPaneRef.current) {
      resultsPaneRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (workspaceRef.current && window.innerWidth >= 1024) {
      const top = workspaceRef.current.getBoundingClientRect().top + window.scrollY - 82;
      if (top > window.scrollY + 24 || window.scrollY > top + 120) {
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    }
  };

  const activeTool = selectedToolId ? TOOL_MAP[selectedToolId] : null;
  const recentTools = recents.map((id) => TOOL_MAP[id]).filter(Boolean).slice(0, 6);

  const heroStatGroups = ['developer', 'everyday', 'image', 'math']
    .map((id) => GROUP_MAP[id])
    .filter(Boolean);

  const currentLang = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#f4f6f5] text-[#111318] dark:bg-[#131419] dark:text-[#f1f3f5] transition-colors ${
        settings.showDots ? 'tk-bg-dots' : 'tk-bg-plain'
      }`}
    >
      {/* Header: Brand left, nav center, Language + Theme + Settings + X logo right */}
      <header className="sticky top-0 z-30 border-b border-[#d6dbd8]/80 dark:border-[#242832]/90 bg-[#f4f6f5]/85 dark:bg-[#131419]/85 backdrop-blur-md">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => switchView('catalog')}
            className="flex items-center gap-2.5 text-lg font-display font-extrabold tracking-tight whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--tk-accent)] rounded-lg"
          >
            <ToolsKitLogo />
            <span>
              Tools<span style={{ color: 'var(--tk-accent-ink)' }}>Kit</span>
            </span>
          </button>

          {/* Center Nav */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#525866] dark:text-[#9aa3b2]">
            {(
              [
                ['catalog', t.navCatalog],
                ['live', t.navLive],
                ['links', t.navLinks],
                ['favorites', t.navFavorites],
              ] as const
            ).map(([id, label]) => {
              const active = !activeTool && view === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => switchView(id)}
                  style={active ? { borderColor: 'var(--tk-accent)' } : undefined}
                  className={`py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
                    active
                      ? 'text-[#111318] dark:text-white font-semibold'
                      : 'border-transparent hover:text-[#111318] dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Language, Theme, Settings, X account */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Switcher */}
            <div className="relative" ref={langBoxRef}>
              <button
                type="button"
                onClick={() => setLangOpen((o) => !o)}
                aria-expanded={langOpen}
                aria-haspopup="listbox"
                aria-label={t.language}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6dbd8] dark:border-[#2a2e38] bg-white/90 dark:bg-[#1a1c24] px-2.5 py-1.5 text-xs font-medium text-[#111318] dark:text-[#e9edf2] hover:border-[var(--tk-accent)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Globe className="h-3.5 w-3.5 opacity-80" />
                <span className="font-mono uppercase">{currentLang.code}</span>
                <ChevronDown className="h-3 w-3 opacity-60 hidden sm:block" />
              </button>
              {langOpen && (
                <div
                  role="listbox"
                  aria-label={t.language}
                  className="absolute right-0 mt-2 w-44 rounded-xl border border-[#d6dbd8] dark:border-[#2a2e38] bg-white dark:bg-[#171920] shadow-xl p-1.5 z-50"
                >
                  {LANGUAGES.map((l) => {
                    const active = l.code === lang;
                    return (
                      <button
                        key={l.code}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          setLang(l.code);
                          setLangOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--tk-accent)] text-[#0b0e11] font-semibold'
                            : 'hover:bg-[#edf1ee] dark:hover:bg-[#232631] text-[#111318] dark:text-[#e9edf2]'
                        }`}
                      >
                        <span>{l.native}</span>
                        <span className="font-mono text-[10px] opacity-75 uppercase">{l.code}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={t.theme}
              className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-[#d6dbd8] dark:border-[#2a2e38] bg-white/90 dark:bg-[#1a1c24] text-[#111318] dark:text-[#e9edf2] hover:border-[var(--tk-accent)] hover:text-[var(--tk-accent-ink)] transition-colors cursor-pointer"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Settings */}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label={t.settings}
              title={t.settings}
              className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-[#d6dbd8] dark:border-[#2a2e38] bg-white/90 dark:bg-[#1a1c24] text-[#111318] dark:text-[#e9edf2] hover:border-[var(--tk-accent)] hover:text-[var(--tk-accent-ink)] transition-colors cursor-pointer"
            >
              <Settings className="h-4 w-4" />
            </button>

            {/* Visit Counter */}
            <div
              title={`${visitCount.toLocaleString()} ${visitCount === 1 ? 'visit' : 'visits'} recorded in this browser`}
              aria-label={`${visitCount.toLocaleString()} visits`}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#d6dbd8] dark:border-[#2a2e38] bg-white/90 dark:bg-[#1a1c24] text-xs font-mono font-semibold tabular-nums text-[#111318] dark:text-[#e9edf2] whitespace-nowrap shrink-0"
            >
              <Eye className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--tk-accent-ink)' }} />
              <span>{visitCount.toLocaleString()}</span>
            </div>

            {/* X Account Link */}
            <a
              href={X_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow @_Nachindhaa on X"
              title="@_Nachindhaa on X"
              className="inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#d6dbd8] dark:border-[#2a2e38] bg-[#111318] text-white dark:bg-white dark:text-[#0b0e11] hover:scale-[1.04] hover:border-[var(--tk-accent)] transition-all text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <XLogoIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">@_Nachindhaa</span>
            </a>
          </div>
        </div>

        {/* Mobile nav strip */}
        <nav className="lg:hidden flex items-center gap-5 overflow-x-auto px-4 py-2 border-t border-[#dce1de] dark:border-[#20232c] text-xs font-medium text-[#525866] dark:text-[#9aa3b2]">
          {(
            [
              ['catalog', t.navCatalog],
              ['live', t.navLive],
              ['links', t.navLinks],
              ['favorites', t.navFavorites],
            ] as const
          ).map(([id, label]) => {
            const active = !activeTool && view === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => switchView(id)}
                style={active ? { borderColor: 'var(--tk-accent)' } : undefined}
                className={`whitespace-nowrap shrink-0 pb-0.5 border-b-2 cursor-pointer ${
                  active ? 'text-[#111318] dark:text-white font-semibold' : 'border-transparent'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-11">
        {activeTool ? (
          <ToolView
            tool={activeTool}
            isFavorite={favorites.includes(activeTool.id)}
            onToggleFavorite={toggleFavorite}
            onBack={() => setSelectedToolId(null)}
            onOpenTool={openTool}
          />
        ) : view === 'links' ? (
          <LinkIndexView onOpenTool={openTool} />
        ) : (
          <div className="space-y-10">
            {/* Hero Section inspired directly by the attached screenshot */}
            <section className="space-y-8">
              <div className="flex flex-col items-center text-center space-y-5 max-w-3xl mx-auto pt-2 sm:pt-4">
                <a
                  href={X_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#d6dbd8] dark:border-[#2c313d] bg-white/80 dark:bg-[#191b22]/90 px-3.5 py-1.5 text-xs text-[#525866] dark:text-[#b4bcc9] hover:border-[var(--tk-accent)] transition-colors"
                >
                  <XLogoIcon className="h-3 w-3 text-[#111318] dark:text-white" />
                  <span>Curated by @_Nachindhaa</span>
                  <span aria-hidden="true">·</span>
                  <span>10 categories · {BUILT_IN_TOOL_IDS.length} live</span>
                </a>

                {view === 'catalog' ? (
                  <h1 className="font-display text-[clamp(2.5rem,5.8vw,4.5rem)] font-extrabold leading-[1.06] tracking-tight">
                    <span className="tk-hero-stamp rounded-xl px-3.5 py-0.5 mr-2.5 sm:mr-3.5 tabular-nums">
                      {TOOLS.length.toLocaleString()}
                    </span>
                    <span>{t.heroTitleSuffix}</span>
                    <br />
                    <span>{t.heroTitleLine2}</span>
                  </h1>
                ) : (
                  <h1 className="font-display text-[clamp(2.25rem,4.6vw,3.6rem)] font-extrabold leading-[1.08] tracking-tight">
                    {view === 'live' ? t.liveTitle : t.favTitle}
                  </h1>
                )}

                <p className="text-[15px] sm:text-base text-[#525866] dark:text-[#9aa3b2] leading-relaxed max-w-xl">
                  {view === 'live'
                    ? t.liveSubtitle
                    : view === 'favorites'
                    ? t.favSubtitle
                    : t.heroSubtitle}
                </p>

                {/* Primary search */}
                <div className="w-full max-w-xl relative pt-1">
                  <Search className="h-4 w-4 text-[#6b7280] dark:text-[#868fa0] absolute left-4 top-[calc(50%+2px)] -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchRef}
                    type="search"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setCatalogPage(1);
                    }}
                    placeholder={t.searchPlaceholder}
                    aria-label="Search tools"
                    className="w-full rounded-xl border-2 border-[#d6dbd8] dark:border-[#2c313e] bg-white/95 dark:bg-[#191b22]/95 pl-11 pr-11 py-3 text-sm text-[#111318] dark:text-white placeholder:text-[#6b7280] dark:placeholder:text-[#7c8496] focus:outline-none focus:border-[var(--tk-accent)] transition-colors shadow-sm"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setCatalogPage(1);
                      }}
                      aria-label="Clear search"
                      className="absolute right-3 top-[calc(50%+2px)] -translate-y-1/2 p-1 text-[#6b7280] hover:text-[#111318] dark:hover:text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Bold Bento Stat Strip (inspired directly by attached screenshot) */}
              {view === 'catalog' && !search && selectedGroup === 'all' && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
                  {/* Primary emerald hero stat card */}
                  <button
                    type="button"
                    onClick={() => switchView('links')}
                    className="tk-stat-card relative overflow-hidden rounded-2xl border-2 border-[#0b0e11] p-6 text-left cursor-pointer md:col-span-2 xl:col-span-1 flex flex-col justify-between min-h-[152px]"
                    style={{ backgroundColor: 'var(--tk-accent)', color: 'var(--tk-accent-text)' }}
                  >
                    <div
                      aria-hidden="true"
                      className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-black/10 pointer-events-none"
                    />
                    <div className="relative text-[11px] font-semibold tracking-wider uppercase opacity-80">
                      {t.totalUnique}
                    </div>
                    <div className="relative my-2 font-display text-5xl font-extrabold tabular-nums tracking-tight">
                      {TOOLS.length.toLocaleString()}
                    </div>
                    <div className="relative text-xs font-medium opacity-80 flex items-center justify-between gap-2">
                      <span>{t.acrossCollections}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" />
                    </div>
                  </button>

                  {/* 4 vibrant dark category highlight cards with circular corner wash */}
                  {heroStatGroups.map((g) => {
                    const cnt = groupCounts[g.id] || 0;
                    const liveCnt = groupLiveCounts[g.id] || 0;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => selectGroup(g.id)}
                        className="tk-stat-card relative overflow-hidden rounded-2xl border border-[#d6dbd8] dark:border-[#2c303b] bg-white/95 dark:bg-[#1a1c24]/95 p-5 text-left cursor-pointer flex flex-col justify-between min-h-[152px] hover:border-[color:var(--cat-color)]"
                        style={{ '--cat-color': g.color } as React.CSSProperties}
                      >
                        <div
                          aria-hidden="true"
                          className="absolute -right-9 -top-9 h-28 w-28 rounded-full opacity-20 dark:opacity-25 pointer-events-none"
                          style={{ backgroundColor: g.color }}
                        />
                        <div className="relative flex items-center gap-2.5 text-xs font-semibold text-[#525866] dark:text-[#b4bcc9] uppercase tracking-wider">
                          <GroupLogo groupId={g.id} size="md" />
                          <span className="truncate">{g.name}</span>
                        </div>
                        <div className="relative my-2 font-display text-4xl font-extrabold tabular-nums tracking-tight">
                          {cnt}
                        </div>
                        <div className="relative text-xs text-[#6b7280] dark:text-[#8e97a8] flex items-center justify-between">
                          <span>{liveCnt > 0 ? `${liveCnt} live built-in` : 'Directory links'}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Recents */}
            {view === 'catalog' && recentTools.length > 0 && !search && selectedGroup === 'all' && (
              <section className="space-y-2.5">
                <h2 className="text-xs font-medium text-[#525866] dark:text-[#9aa3b2]">{t.recent}</h2>
                <div className="flex flex-wrap gap-2">
                  {recentTools.map((rt) => (
                    <button
                      key={rt.id}
                      type="button"
                      onClick={() => openTool(rt.id)}
                      className="lk-btn-secondary py-1.5 pl-2 pr-3 text-xs hover:border-[var(--tk-accent)]"
                    >
                      <ToolLogo tool={rt} size="sm" />
                      <span>{rt.name}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Main Workspace: Fixed Left Category Rail + Independently Scrollable Right Tools Pane */}
            <div
              ref={workspaceRef}
              className="grid grid-cols-1 lg:grid-cols-[248px_1fr] gap-8 items-start scroll-mt-[82px]"
            >
              {view !== 'favorites' && (
                <aside className="lg:sticky lg:top-[82px] lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto tk-subtle-scroll lg:pr-1">
                  <div className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-4">
                    <button
                      type="button"
                      onClick={() => selectGroup('all')}
                      className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all border ${
                        selectedGroup === 'all'
                          ? 'border-[var(--tk-accent)] bg-[var(--tk-accent)]/15 text-[#111318] dark:text-white'
                          : 'border-transparent text-[#525866] dark:text-[#9aa3b2] hover:bg-white/70 dark:hover:bg-[#1b1e27]'
                      }`}
                    >
                      <span>{t.allCategories}</span>
                      <span className="font-mono tabular-nums text-[11px] opacity-80">
                        {view === 'live' ? BUILT_IN_TOOL_IDS.length : TOOLS.length}
                      </span>
                    </button>

                    {GROUPS.map((g) => {
                      const count = view === 'live' ? groupLiveCounts[g.id] || 0 : groupCounts[g.id] || 0;
                      if (view === 'live' && count === 0) return null;
                      const active = selectedGroup === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => selectGroup(g.id)}
                          style={
                            active
                              ? {
                                  borderColor: g.color,
                                  backgroundColor: `${g.color}1a`,
                                }
                              : undefined
                          }
                          className={`group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all border ${
                            active
                              ? 'text-[#111318] dark:text-white font-semibold'
                              : 'border-transparent text-[#525866] dark:text-[#9aa3b2] hover:bg-white/70 dark:hover:bg-[#1b1e27] hover:text-[#111318] dark:hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <GroupLogo groupId={g.id} size="sm" />
                            <span className="truncate">{g.name}</span>
                          </span>
                          <span className="font-mono tabular-nums text-[11px] opacity-80">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </aside>
              )}

              <section
                ref={resultsPaneRef}
                className={`space-y-5 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto tk-subtle-scroll lg:pr-2 lg:pb-8 ${
                  view === 'favorites' ? 'lg:col-span-2' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm font-semibold">
                    {view === 'favorites'
                      ? `${filteredTools.length} ${t.savedTools}`
                      : selectedGroup === 'all'
                      ? `${filteredTools.length.toLocaleString()} tools`
                      : `${GROUP_MAP[selectedGroup]?.name || selectedGroup} — ${filteredTools.length} tools`}
                  </div>

                  {view !== 'favorites' && availableSubcats.length > 0 && (
                    <select
                      value={selectedSubcat}
                      onChange={(e) => {
                        setSelectedSubcat(e.target.value);
                        setCatalogPage(1);
                      }}
                      aria-label={t.allSubcats}
                      className="lk-input w-auto py-1.5 text-xs"
                    >
                      <option value="all">{t.allSubcats}</option>
                      {availableSubcats.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {filteredTools.length === 0 ? (
                  <div className="lk-panel p-12 text-center space-y-3">
                    <h3 className="text-base font-semibold">
                      {view === 'favorites' ? t.noFavorites : t.noMatches}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        if (view === 'favorites') {
                          switchView('catalog');
                        } else {
                          setSearch('');
                          selectGroup('all');
                        }
                      }}
                      className="lk-btn-primary text-xs"
                    >
                      {view === 'favorites' ? t.browseCatalog : t.resetFilters}
                    </button>
                  </div>
                ) : showGrouped ? (
                  <div className="space-y-12">
                    {groupedSections.map(({ group, tools: groupTools }) => (
                      <div
                        key={group.id}
                        id={`cat-${group.id}`}
                        className="space-y-4"
                        style={{ contentVisibility: 'auto', containIntrinsicSize: '0 420px' }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#dce1de] dark:border-[#242832]">
                          <div className="flex items-center gap-3 min-w-0">
                            <GroupLogo groupId={group.id} size="md" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2.5">
                                <h2 className="font-display text-xl font-bold tracking-tight">
                                  {group.name}
                                </h2>
                                <span
                                  className="font-mono text-xs font-semibold tabular-nums"
                                  style={{ color: group.color }}
                                >
                                  {groupTools.length}
                                </span>
                              </div>
                              <p className="text-xs text-[#525866] dark:text-[#9aa3b2] truncate">
                                {group.description}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              selectGroup(group.id);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="lk-btn-secondary py-1.5 px-3 text-xs"
                          >
                            <span>View {group.name}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div
                          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 ${
                            settings.compactCards ? 'gap-2.5' : 'gap-3.5'
                          }`}
                        >
                          {groupTools.map((tool) => {
                            const grp = GROUP_MAP[tool.groupId];
                            const sub = CATEGORY_MAP[tool.categoryId];
                            const isLive = hasBuiltInTool(tool.id);
                            const saved = favorites.includes(tool.id);
                            const accentColor = grp?.color || '#34f587';
                            return (
                              <article
                                key={tool.id}
                                role="button"
                                tabIndex={0}
                                onClick={() => openTool(tool.id)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    openTool(tool.id);
                                  }
                                }}
                                style={{ '--card-accent': accentColor } as React.CSSProperties}
                                className={`tk-tool-card relative overflow-hidden rounded-xl border border-[#d9dfdc] dark:border-[#262a35] bg-white/95 dark:bg-[#191b23]/95 flex flex-col justify-between gap-3 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--tk-accent)] ${
                                  settings.compactCards ? 'p-3' : 'p-3.5'
                                }`}
                              >
                                <div
                                  aria-hidden="true"
                                  className="absolute -right-8 -top-8 h-20 w-20 rounded-full opacity-[0.09] dark:opacity-[0.12] pointer-events-none"
                                  style={{ backgroundColor: accentColor }}
                                />

                                <div className="relative space-y-2.5">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <ToolLogo tool={tool} size={settings.compactCards ? 'sm' : 'md'} />
                                      <div className="min-w-0">
                                        <div className="text-[10px] font-medium text-[#525866] dark:text-[#9aa3b2] truncate">
                                          {sub?.name || grp?.name}
                                        </div>
                                        <h3 className="text-[14px] font-semibold leading-snug truncate">
                                          {tool.name}
                                        </h3>
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleFavorite(tool.id);
                                      }}
                                      aria-label={saved ? `Remove ${tool.name}` : `Save ${tool.name}`}
                                      className="p-1 -m-1 text-[#7b8494] hover:text-[#ffbf3c] cursor-pointer shrink-0 transition-colors"
                                    >
                                      <Star
                                        className={`h-3.5 w-3.5 ${
                                          saved ? 'fill-[#ffbf3c] text-[#ffbf3c]' : ''
                                        }`}
                                      />
                                    </button>
                                  </div>

                                  {settings.showDescriptions && (
                                    <p className="text-xs text-[#525866] dark:text-[#9aa3b2] leading-relaxed line-clamp-2">
                                      {tool.description}
                                    </p>
                                  )}
                                </div>

                                <div className="relative flex items-center justify-between pt-2 border-t border-[#ecefef] dark:border-[#232630] text-[11px]">
                                  <span
                                    className="font-medium text-[#525866] dark:text-[#9aa3b2]"
                                    style={isLive ? { color: 'var(--tk-accent-ink)' } : undefined}
                                  >
                                    {isLive ? t.builtInLive : grp?.name}
                                  </span>
                                  <span
                                    className="font-semibold"
                                    style={{ color: isLive ? 'var(--tk-accent-ink)' : accentColor }}
                                  >
                                    {t.openTool} →
                                  </span>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    <div
                      className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 ${
                        settings.compactCards ? 'gap-2.5' : 'gap-3.5'
                      }`}
                    >
                      {pageTools.map((tool) => {
                        const grp = GROUP_MAP[tool.groupId];
                        const sub = CATEGORY_MAP[tool.categoryId];
                        const isLive = hasBuiltInTool(tool.id);
                        const saved = favorites.includes(tool.id);
                        const accentColor = grp?.color || '#34f587';
                        return (
                          <article
                            key={tool.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => openTool(tool.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                openTool(tool.id);
                              }
                            }}
                            style={{ '--card-accent': accentColor } as React.CSSProperties}
                            className={`tk-tool-card relative overflow-hidden rounded-xl border border-[#d9dfdc] dark:border-[#262a35] bg-white/95 dark:bg-[#191b23]/95 flex flex-col justify-between gap-3 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--tk-accent)] ${
                              settings.compactCards ? 'p-3' : 'p-3.5'
                            }`}
                          >
                            <div
                              aria-hidden="true"
                              className="absolute -right-8 -top-8 h-20 w-20 rounded-full opacity-[0.09] dark:opacity-[0.12] pointer-events-none"
                              style={{ backgroundColor: accentColor }}
                            />

                            <div className="relative space-y-2.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <ToolLogo tool={tool} size={settings.compactCards ? 'sm' : 'md'} />
                                  <div className="min-w-0">
                                    <div className="text-[10px] font-medium text-[#525866] dark:text-[#9aa3b2] truncate">
                                      {sub?.name || grp?.name}
                                    </div>
                                    <h3 className="text-[14px] font-semibold leading-snug truncate">
                                      {tool.name}
                                    </h3>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleFavorite(tool.id);
                                  }}
                                  aria-label={saved ? `Remove ${tool.name}` : `Save ${tool.name}`}
                                  className="p-1 -m-1 text-[#7b8494] hover:text-[#ffbf3c] cursor-pointer shrink-0 transition-colors"
                                >
                                  <Star
                                    className={`h-3.5 w-3.5 ${
                                      saved ? 'fill-[#ffbf3c] text-[#ffbf3c]' : ''
                                    }`}
                                  />
                                </button>
                              </div>

                              {settings.showDescriptions && (
                                <p className="text-xs text-[#525866] dark:text-[#9aa3b2] leading-relaxed line-clamp-2">
                                  {tool.description}
                                </p>
                              )}
                            </div>

                            <div className="relative flex items-center justify-between pt-2 border-t border-[#ecefef] dark:border-[#232630] text-[11px]">
                              <span
                                className="font-medium text-[#525866] dark:text-[#9aa3b2]"
                                style={isLive ? { color: 'var(--tk-accent-ink)' } : undefined}
                              >
                                {isLive ? t.builtInLive : grp?.name}
                              </span>
                              <span
                                className="font-semibold"
                                style={{ color: isLive ? 'var(--tk-accent-ink)' : accentColor }}
                              >
                                {t.openTool} →
                              </span>
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {totalPages > 1 && (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#dce1de] dark:border-[#232630] text-xs text-[#525866] dark:text-[#9aa3b2]">
                        <span className="tabular-nums">
                          {t.showing} {(safePage - 1) * CATALOG_PAGE_SIZE + 1}–
                          {Math.min(safePage * CATALOG_PAGE_SIZE, filteredTools.length)} /{' '}
                          {filteredTools.length.toLocaleString()}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => {
                              setCatalogPage((p) => Math.max(1, p - 1));
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="lk-btn-secondary py-1.5 px-3 text-xs"
                          >
                            {t.previous}
                          </button>
                          <span className="font-mono tabular-nums px-1">
                            {safePage} / {totalPages}
                          </span>
                          <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() => {
                              setCatalogPage((p) => Math.min(totalPages, p + 1));
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="lk-btn-secondary py-1.5 px-3 text-xs"
                          >
                            {t.next}
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </section>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#dce1de] dark:border-[#232630] py-6 mt-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#525866] dark:text-[#9aa3b2]">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-[#111318] dark:text-white">ToolsKit</span>
            <span aria-hidden="true">·</span>
            <span>{TOOLS.length} tools across 10 categories · {BUILT_IN_TOOL_IDS.length} live locally</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://buymeacoffee.com/vechalapuly"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#0b0e11] bg-[#ffdd00] hover:bg-[#f5d300] text-[#0b0e11] px-4 py-1.5 text-xs font-extrabold shadow-[2px_2px_0_#0b0e11] hover:shadow-[4px_4px_0_#0b0e11] hover:-translate-y-0.5 active:translate-y-0 transition-all"
            >
              <Coffee className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Buy Me a Coffee</span>
            </a>
            <a
              href={X_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#111318] dark:hover:text-white transition-colors"
            >
              <XLogoIcon className="h-3.5 w-3.5" />
              <span>@_Nachindhaa</span>
            </a>
            <button
              type="button"
              onClick={() => switchView('links')}
              className="hover:text-[#111318] dark:hover:text-white cursor-pointer"
            >
              {t.navLinks} ({ALL_EXTRACTED_LINKS.length})
            </button>
          </div>
        </div>
      </footer>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        dark={dark}
        onSetDark={setDark}
        lang={lang}
        onSetLang={setLang}
        settings={settings}
        onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
        favoritesCount={favorites.length}
        recentsCount={recents.length}
        onClearData={() => {
          setFavorites([]);
          setRecents([]);
        }}
      />
    </div>
  );
}
