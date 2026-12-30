import React, { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, SlidersHorizontal, Star } from 'lucide-react';
import {
  CATEGORY_MAP,
  GROUP_MAP,
  type ToolRecord,
} from '../data/localkitCatalog';
import { BUILT_IN_TOOLS } from './tools/toolRegistry';
import { UniversalToolWorkbench } from './tools/UniversalToolWorkbench';
import { getToolAttributes } from './tools/toolAttributes';
import { GroupLogo, ToolLogo } from './ToolIcon';

export function ToolView({
  tool,
  isFavorite,
  onToggleFavorite,
  onBack,
}: {
  tool: ToolRecord;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onBack: () => void;
  onOpenTool?: (id: string) => void;
}) {
  const group = GROUP_MAP[tool.groupId];
  const category = CATEGORY_MAP[tool.categoryId];
  const LiveComponent = BUILT_IN_TOOLS[tool.id];
  const accentColor = group?.color || '#34f587';
  const attrs = getToolAttributes(tool);
  const [showAttrs, setShowAttrs] = useState(true);

  return (
    <div className="space-y-6">
      {/* Top Bar: Tactile colorful Back button + Category Logo Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          style={{ '--btn-accent': accentColor } as React.CSSProperties}
          className="group inline-flex items-center gap-2 rounded-xl border-2 border-[#d0d6d3] dark:border-[#2e3340] bg-white dark:bg-[#1a1c24] px-4 py-2 text-sm font-semibold text-[#111318] dark:text-white cursor-pointer transition-all duration-150 hover:border-[color:var(--btn-accent)] hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--btn-accent)] active:translate-y-0 active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--tk-accent)]"
        >
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-1"
            style={{ color: accentColor }}
          />
          <span>Back to catalog</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-[#525866] dark:text-[#9aa3b2] rounded-lg border border-[#dce1de] dark:border-[#262a34] bg-white/80 dark:bg-[#181a21]/80 px-3 py-1.5">
          <GroupLogo groupId={tool.groupId} size="xs" />
          <span className="font-medium text-[#111318] dark:text-[#e9edf2]">{group?.name || tool.groupId}</span>
          {category && (
            <>
              <span aria-hidden="true" className="opacity-50">/</span>
              <span>{category.name}</span>
            </>
          )}
        </div>
      </div>

      {/* Tool Title Header */}
      <div className="border-b border-[#dce1de] dark:border-[#242832] pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4 max-w-2xl">
          <ToolLogo tool={tool} size="lg" />
          <div className="space-y-1">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              {tool.name}
            </h1>
            <p className="text-sm sm:text-base text-[#525866] dark:text-[#9aa3b2] leading-relaxed">
              {tool.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAttrs((s) => !s)}
            className="lk-btn-secondary py-2 px-3 text-xs"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: accentColor }} />
            <span>Attributes</span>
            {showAttrs ? <ChevronUp className="h-3.5 w-3.5 opacity-60" /> : <ChevronDown className="h-3.5 w-3.5 opacity-60" />}
          </button>
          <button
            type="button"
            onClick={() => onToggleFavorite(tool.id)}
            className="lk-btn-secondary py-2 px-3.5 text-xs"
          >
            <Star
              className={`h-3.5 w-3.5 ${
                isFavorite ? 'fill-[#ffbf3c] text-[#ffbf3c]' : ''
              }`}
            />
            <span>{isFavorite ? 'Saved' : 'Save tool'}</span>
          </button>
        </div>
      </div>

      {/* Tool-specific Attributes & Capabilities Panel */}
      {showAttrs && (
        <section
          className="rounded-xl border border-[#d6dbd8] dark:border-[#262a35] bg-white/90 dark:bg-[#161820]/90 overflow-hidden"
          style={{ borderTop: `3px solid ${accentColor}` }}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#e7ebe8] dark:divide-[#232732]">
            {attrs.specs.map((spec) => (
              <div key={spec.label} className="px-4 py-3">
                <div className="text-[11px] text-[#525866] dark:text-[#8e97a8]">{spec.label}</div>
                <div className="mt-0.5 text-xs font-semibold text-[#111318] dark:text-[#eef1f4] truncate" title={spec.value}>
                  {spec.value}
                </div>
              </div>
            ))}
          </div>
          <div className="px-4 py-2.5 border-t border-[#e7ebe8] dark:border-[#232732] bg-[#f7f9f8] dark:bg-[#12141a] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-[#525866] dark:text-[#9aa3b2]">
            <span className="font-semibold text-[#111318] dark:text-[#d9dfe8]">Supported attributes:</span>
            {attrs.options.map((opt, idx) => (
              <React.Fragment key={opt}>
                <span>{opt}</span>
                {idx < attrs.options.length - 1 && (
                  <span aria-hidden="true" className="opacity-40">·</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </section>
      )}

      {/* Active Tool Workbench */}
      <div className="pt-1">
        {LiveComponent ? (
          <LiveComponent />
        ) : (
          <UniversalToolWorkbench tool={tool} />
        )}
      </div>
    </div>
  );
}
