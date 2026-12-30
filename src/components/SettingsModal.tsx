import React from 'react';
import { Moon, Sun, Trash2, X } from 'lucide-react';
import { LANGUAGES, type LangCode } from '../i18n';

export type AccentPreset = 'emerald' | 'cyan' | 'amber' | 'violet' | 'coral';

export interface AppSettings {
  accent: AccentPreset;
  showDots: boolean;
  compactCards: boolean;
  showDescriptions: boolean;
}

const ACCENT_OPTIONS: { id: AccentPreset; label: string; color: string }[] = [
  { id: 'emerald', label: 'Emerald', color: '#34f587' },
  { id: 'cyan', label: 'Cyan', color: '#38e1ff' },
  { id: 'amber', label: 'Amber', color: '#ffbf3c' },
  { id: 'violet', label: 'Violet', color: '#c084fc' },
  { id: 'coral', label: 'Coral', color: '#ff6b6b' },
];

export function SettingsModal({
  open,
  onClose,
  dark,
  onSetDark,
  lang,
  onSetLang,
  settings,
  onUpdateSettings,
  favoritesCount,
  recentsCount,
  onClearData,
}: {
  open: boolean;
  onClose: () => void;
  dark: boolean;
  onSetDark: (v: boolean) => void;
  lang: LangCode;
  onSetLang: (l: LangCode) => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  favoritesCount: number;
  recentsCount: number;
  onClearData: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#d6dbd8] dark:border-[#2c303b] bg-white dark:bg-[#171920] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#e5e9e6] dark:border-[#262a34]">
          <h2 id="settings-title" className="font-display text-lg font-bold">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-1.5 rounded-lg text-[#525866] dark:text-[#9aa3b2] hover:bg-[#edf1ee] dark:hover:bg-[#232631] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-sm">
          {/* Accent color */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#525866] dark:text-[#9aa3b2]">Accent color</div>
            <div className="grid grid-cols-5 gap-2">
              {ACCENT_OPTIONS.map((opt) => {
                const active = settings.accent === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ accent: opt.id })}
                    className={`flex flex-col items-center gap-1.5 rounded-lg border py-2.5 px-1 text-[11px] font-medium transition-all cursor-pointer ${
                      active
                        ? 'border-[#111318] dark:border-white bg-[#f3f5f4] dark:bg-[#232631]'
                        : 'border-[#dfe4e1] dark:border-[#262a34] hover:border-[#aeb6b1] dark:hover:border-[#3e4454]'
                    }`}
                  >
                    <span
                      className="h-5 w-5 rounded-full border border-black/20"
                      style={{ backgroundColor: opt.color }}
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme */}
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-medium text-[#525866] dark:text-[#9aa3b2]">Appearance</span>
            <div className="inline-flex rounded-lg border border-[#d6dbd8] dark:border-[#2a2e38] bg-[#f3f5f4] dark:bg-[#111318] p-0.5">
              <button
                type="button"
                onClick={() => onSetDark(false)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  !dark
                    ? 'bg-white text-[#111318] shadow-xs'
                    : 'text-[#9aa3b2] hover:text-white'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => onSetDark(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  dark
                    ? 'bg-[#252834] text-white shadow-xs'
                    : 'text-[#525866] hover:text-[#111318]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          {/* Language */}
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="settings-lang" className="text-xs font-medium text-[#525866] dark:text-[#9aa3b2]">
              Language
            </label>
            <select
              id="settings-lang"
              value={lang}
              onChange={(e) => onSetLang(e.target.value as LangCode)}
              className="lk-input w-40 py-1.5 text-xs"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native} ({l.label})
                </option>
              ))}
            </select>
          </div>

          {/* Toggles */}
          <div className="space-y-3 pt-1 border-t border-[#e5e9e6] dark:border-[#262a34]">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <div className="text-xs font-medium">Dotted grid background</div>
                <div className="text-[11px] text-[#6b7280] dark:text-[#868fa0]">Show the subtle dot matrix across the page</div>
              </div>
              <input
                type="checkbox"
                checked={settings.showDots}
                onChange={(e) => onUpdateSettings({ showDots: e.target.checked })}
                className="h-4 w-4 accent-[#34f587] cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <div className="text-xs font-medium">Compact card density</div>
                <div className="text-[11px] text-[#6b7280] dark:text-[#868fa0]">Fit more tools on each row</div>
              </div>
              <input
                type="checkbox"
                checked={settings.compactCards}
                onChange={(e) => onUpdateSettings({ compactCards: e.target.checked })}
                className="h-4 w-4 accent-[#34f587] cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <div className="text-xs font-medium">Show descriptions on cards</div>
                <div className="text-[11px] text-[#6b7280] dark:text-[#868fa0]">Toggle one-line summaries inside catalog cards</div>
              </div>
              <input
                type="checkbox"
                checked={settings.showDescriptions}
                onChange={(e) => onUpdateSettings({ showDescriptions: e.target.checked })}
                className="h-4 w-4 accent-[#34f587] cursor-pointer"
              />
            </label>
          </div>

          {/* Local data reset */}
          <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#e5e9e6] dark:border-[#262a34]">
            <div className="text-[11px] text-[#6b7280] dark:text-[#868fa0] tabular-nums">
              {favoritesCount} saved · {recentsCount} recent locally
            </div>
            <button
              type="button"
              disabled={favoritesCount === 0 && recentsCount === 0}
              onClick={onClearData}
              className="lk-btn-secondary py-1.5 px-3 text-xs text-[#dc2626] dark:text-[#ff7a6b]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear saved</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
