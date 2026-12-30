import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Search } from 'lucide-react';
import {
  ALL_EXTRACTED_LINKS,
  CATEGORY_MAP,
  GROUPS,
  GROUP_MAP,
  type ExtractedLink,
} from '../data/localkitCatalog';
import { hasBuiltInTool } from './tools/toolRegistry';
import { copyToClipboard, downloadText } from './tools/shared';

const PAGE_SIZE = 60;

export function LinkIndexView({
  onOpenTool,
}: {
  onOpenTool: (toolId: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'tool' | 'group' | 'subcategory'>('all');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [builtInOnly, setBuiltInOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_EXTRACTED_LINKS.filter((link) => {
      if (kindFilter !== 'all' && link.kind !== kindFilter) return false;
      if (groupFilter !== 'all' && link.groupId !== groupFilter) return false;
      if (builtInOnly) {
        if (link.kind !== 'tool') return false;
        const toolId = link.id.replace(/^tool-/, '');
        if (!hasBuiltInTool(toolId)) return false;
      }
      if (!q) return true;
      return (
        link.label.toLowerCase().includes(q) ||
        link.path.toLowerCase().includes(q) ||
        link.url.toLowerCase().includes(q) ||
        link.groupId.toLowerCase().includes(q)
      );
    });
  }, [query, kindFilter, groupFilter, builtInOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleCopyOne = async (link: ExtractedLink) => {
    const ok = await copyToClipboard(link.url);
    if (ok) {
      setCopiedId(link.id);
      setTimeout(() => setCopiedId((prev) => (prev === link.id ? null : prev)), 1400);
    }
  };

  const handleCopyAll = async () => {
    const text = filtered.map((l) => l.url).join('\n');
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    }
  };

  const exportTxt = () => {
    downloadText(filtered.map((l) => l.url).join('\n'), 'toolskit-links.txt');
  };

  const exportCsv = () => {
    const rows = [
      'type,label,group,subcategory,path,url,built_in',
      ...filtered.map((l) => {
        const toolId = l.kind === 'tool' ? l.id.replace(/^tool-/, '') : '';
        const builtIn = l.kind === 'tool' && hasBuiltInTool(toolId) ? 'true' : 'false';
        const sub = l.categoryId ? CATEGORY_MAP[l.categoryId]?.name || l.categoryId : '';
        const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
        return [l.kind, esc(l.label), esc(GROUP_MAP[l.groupId]?.name || l.groupId), esc(sub), esc(l.path), esc(l.url), builtIn].join(',');
      }),
    ];
    downloadText(rows.join('\n'), 'toolskit-links.csv', 'text/csv');
  };

  const exportJson = () => {
    const data = filtered.map((l) => ({
      kind: l.kind,
      label: l.label,
      group: GROUP_MAP[l.groupId]?.name || l.groupId,
      subcategory: l.categoryId ? CATEGORY_MAP[l.categoryId]?.name || l.categoryId : null,
      path: l.path,
      url: l.url,
      builtIn: l.kind === 'tool' ? hasBuiltInTool(l.id.replace(/^tool-/, '')) : false,
    }));
    downloadText(JSON.stringify(data, null, 2), 'toolskit-links.json', 'application/json');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#e3e0d8] dark:border-[#242427] pb-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs text-[#525866] dark:text-[#9aa3b2] tabular-nums">
            {ALL_EXTRACTED_LINKS.length.toLocaleString()} indexed routes across 10 categories
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Link Index
          </h1>
          <p className="text-sm text-[#525866] dark:text-[#9aa3b2] leading-relaxed">
            All indexed routes across PDF, Image, Data, Design, Media, Business, Money, Math &amp; Science, Everyday, and Developer — searchable, copyable, and exportable as TXT, CSV, or JSON.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onClick={handleCopyAll} className="lk-btn-primary py-2 px-3.5 text-xs">
            {copiedAll ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedAll ? `Copied ${filtered.length}` : `Copy ${filtered.length} URLs`}</span>
          </button>
          <button type="button" onClick={exportTxt} className="lk-btn-secondary py-2 px-3 text-xs">
            <Download className="h-3.5 w-3.5" />
            <span>TXT</span>
          </button>
          <button type="button" onClick={exportCsv} className="lk-btn-secondary py-2 px-3 text-xs">
            <Download className="h-3.5 w-3.5" />
            <span>CSV</span>
          </button>
          <button type="button" onClick={exportJson} className="lk-btn-secondary py-2 px-3 text-xs">
            <Download className="h-3.5 w-3.5" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-[#787166] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by title, slug, or URL…"
            className="lk-input pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f4f2ee] dark:bg-[#17171a] p-0.5">
            {(
              [
                ['all', 'All'],
                ['tool', 'Tools'],
                ['group', 'Groups'],
                ['subcategory', 'Subcategories'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setKindFilter(id);
                  setPage(1);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer whitespace-nowrap ${
                  kindFilter === id
                    ? 'bg-white dark:bg-[#27272c] text-[#1d1b17] dark:text-[#ede7db] shadow-xs'
                    : 'text-[#665f52] dark:text-[#a29a8b]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            value={groupFilter}
            onChange={(e) => {
              setGroupFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by group"
            className="lk-input w-auto py-1.5 text-xs"
          >
            <option value="all">All 10 categories</option>
            {GROUPS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 text-xs text-[#5e584e] dark:text-[#a8a093] cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={builtInOnly}
              onChange={(e) => {
                setBuiltInOnly(e.target.checked);
                setPage(1);
              }}
              className="accent-[#e0592a]"
            />
            <span>Built-in live only</span>
          </label>
        </div>
      </div>

      {/* Dense table */}
      <div className="lk-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e3e0d8] dark:border-[#242427] bg-[#f7f5f0] dark:bg-[#151519] text-xs text-[#665f52] dark:text-[#a29a8b]">
                <th className="py-2.5 px-4 font-medium w-12">#</th>
                <th className="py-2.5 px-4 font-medium">Label</th>
                <th className="py-2.5 px-4 font-medium">Type &amp; Group</th>
                <th className="py-2.5 px-4 font-medium">Extracted Path</th>
                <th className="py-2.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efece5] dark:divide-[#1e1e22] text-sm">
              {slice.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 px-4 text-center text-sm text-[#665f52] dark:text-[#a29a8b]">
                    No links match your current filters.
                  </td>
                </tr>
              ) : (
                slice.map((link, idx) => {
                  const rowNum = (safePage - 1) * PAGE_SIZE + idx + 1;
                  const toolId = link.kind === 'tool' ? link.id.replace(/^tool-/, '') : '';
                  const isLive = link.kind === 'tool' && hasBuiltInTool(toolId);
                  const grp = GROUP_MAP[link.groupId];
                  return (
                    <tr
                      key={link.id}
                      className="hover:bg-[#f7f5f0]/70 dark:hover:bg-[#18181c] transition-colors"
                    >
                      <td className="py-2.5 px-4 font-mono text-xs tabular-nums text-[#787166] dark:text-[#7f796f]">
                        {rowNum}
                      </td>
                      <td className="py-2.5 px-4">
                        {link.kind === 'tool' ? (
                          <button
                            type="button"
                            onClick={() => onOpenTool(toolId)}
                            className="font-medium text-left hover:text-[#b0401a] dark:hover:text-[#ff8b5e] transition-colors cursor-pointer"
                          >
                            {link.label}
                          </button>
                        ) : (
                          <span className="font-medium">{link.label}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-[#665f52] dark:text-[#a29a8b] whitespace-nowrap">
                        <span className="capitalize">{link.kind}</span>
                        {grp && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{grp.name}</span>
                          </>
                        )}
                        {isLive && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span className="text-[#2d7a43] dark:text-[#7fc98f] font-medium">Live built-in</span>
                          </>
                        )}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-xs text-[#5e584e] dark:text-[#a8a093] max-w-[300px] truncate">
                        {link.path}
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {isLive && (
                            <button
                              type="button"
                              onClick={() => onOpenTool(toolId)}
                              className="text-xs font-medium text-[#b0401a] dark:text-[#ff8b5e] hover:underline px-2 py-1 cursor-pointer"
                            >
                              Open
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopyOne(link)}
                            aria-label={`Copy ${link.url}`}
                            className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-[#5e584e] dark:text-[#a8a093] hover:bg-[#ebe8e1] dark:hover:bg-[#242429] cursor-pointer"
                          >
                            {copiedId === link.id ? (
                              <Check className="h-3.5 w-3.5 text-[#2d7a43] dark:text-[#7fc98f]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${link.url} in new tab`}
                            className="inline-flex items-center rounded p-1.5 text-[#5e584e] dark:text-[#a8a093] hover:bg-[#ebe8e1] dark:hover:bg-[#242429]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e3e0d8] dark:border-[#242427] px-4 py-3 text-xs text-[#665f52] dark:text-[#a29a8b]">
          <span className="tabular-nums">
            Showing {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length.toLocaleString()} links
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="lk-btn-secondary py-1 px-2.5 text-xs"
            >
              Previous
            </button>
            <span className="font-mono tabular-nums px-1">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="lk-btn-secondary py-1 px-2.5 text-xs"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
