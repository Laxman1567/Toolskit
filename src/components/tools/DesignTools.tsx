import React, { useMemo, useState } from 'react';
import { CopyButton, DownloadButton, MetricGrid, downloadText, formatBytes } from './shared';

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('')}`;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function relLuminance([r, g, b]: [number, number, number]): number {
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrastRatio(a: [number, number, number], b: [number, number, number]): number {
  const l1 = relLuminance(a);
  const l2 = relLuminance(b);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

export function ColorPickerTool() {
  const [hex, setHex] = useState('#e0592a');

  const rgb = useMemo(() => hexToRgb(hex) || [224, 89, 42] as [number, number, number], [hex]);
  const hsl = useMemo(() => rgbToHsl(rgb[0], rgb[1], rgb[2]), [rgb]);
  const normalizedHex = rgbToHex(rgb[0], rgb[1], rgb[2]);

  const shades = useMemo(() => {
    const steps = [0.85, 0.65, 0.45, 0.25, 0, -0.2, -0.4, -0.6, -0.78];
    return steps.map((f, idx) => {
      const target = f >= 0 ? 255 : 0;
      const amt = Math.abs(f);
      const r = rgb[0] + (target - rgb[0]) * amt;
      const g = rgb[1] + (target - rgb[1]) * amt;
      const b = rgb[2] + (target - rgb[2]) * amt;
      return { step: (idx + 1) * 100, hex: rgbToHex(r, g, b) };
    });
  }, [rgb]);

  const formats = [
    { label: 'HEX', value: normalizedHex },
    { label: 'RGB', value: `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})` },
    { label: 'HSL', value: `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)` },
    { label: 'CSS Variable', value: `--accent: ${normalizedHex};` },
  ];

  return (
    <div className="space-y-4">
      <div className="lk-panel p-4 flex flex-wrap items-center gap-4">
        <input
          type="color"
          value={normalizedHex}
          onChange={(e) => setHex(e.target.value)}
          aria-label="Choose color"
          className="h-14 w-20 rounded border border-[#dedbd3] dark:border-[#2a2a2d] bg-transparent cursor-pointer shrink-0"
        />
        <div className="flex-1 min-w-[180px]">
          <label className="lk-label" htmlFor="color-hex-in">HEX code</label>
          <input
            id="color-hex-in"
            value={hex}
            onChange={(e) => setHex(e.target.value)}
            className="lk-input font-mono"
            placeholder="#e0592a"
          />
        </div>
        <div
          className="h-14 flex-1 min-w-[140px] rounded-md border border-[#dedbd3] dark:border-[#2a2a2d]"
          style={{ backgroundColor: normalizedHex }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {formats.map((f) => (
          <div key={f.label} className="lk-panel p-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs text-[#665f52] dark:text-[#a29a8b]">{f.label}</div>
              <div className="font-mono text-sm font-medium mt-0.5">{f.value}</div>
            </div>
            <CopyButton text={f.value} className="py-1 px-2.5 text-[11px]" />
          </div>
        ))}
      </div>

      <div className="lk-panel p-4 space-y-3">
        <div className="text-xs font-medium text-[#665f52] dark:text-[#a29a8b]">Tints &amp; shades scale (click to copy)</div>
        <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
          {shades.map((s) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setHex(s.hex)}
              className="group text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e0592a] rounded"
            >
              <div
                className="h-14 rounded border border-black/10 dark:border-white/10 transition-transform group-hover:scale-[1.03]"
                style={{ backgroundColor: s.hex }}
              />
              <div className="mt-1 font-mono text-[11px] text-[#665f52] dark:text-[#a29a8b] tabular-nums">{s.step}</div>
              <div className="font-mono text-[11px]">{s.hex}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ContrastCheckerTool() {
  const [fg, setFg] = useState('#ede7db');
  const [bg, setBg] = useState('#111113');

  const fgRgb = hexToRgb(fg) || [237, 231, 219] as [number, number, number];
  const bgRgb = hexToRgb(bg) || [17, 17, 19] as [number, number, number];
  const ratio = contrastRatio(fgRgb, bgRgb);
  const aaNormal = ratio >= 4.5;
  const aaLarge = ratio >= 3;
  const aaaNormal = ratio >= 7;
  const aaaLarge = ratio >= 4.5;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="lk-panel p-4 flex items-center gap-3">
          <input
            type="color"
            value={rgbToHex(...fgRgb)}
            onChange={(e) => setFg(e.target.value)}
            aria-label="Foreground color"
            className="h-11 w-14 rounded border border-[#dedbd3] dark:border-[#2a2a2d] cursor-pointer"
          />
          <div className="flex-1">
            <label className="lk-label" htmlFor="cc-fg">Foreground (text)</label>
            <input id="cc-fg" value={fg} onChange={(e) => setFg(e.target.value)} className="lk-input font-mono text-xs" />
          </div>
        </div>
        <div className="lk-panel p-4 flex items-center gap-3">
          <input
            type="color"
            value={rgbToHex(...bgRgb)}
            onChange={(e) => setBg(e.target.value)}
            aria-label="Background color"
            className="h-11 w-14 rounded border border-[#dedbd3] dark:border-[#2a2a2d] cursor-pointer"
          />
          <div className="flex-1">
            <label className="lk-label" htmlFor="cc-bg">Background</label>
            <input id="cc-bg" value={bg} onChange={(e) => setBg(e.target.value)} className="lk-input font-mono text-xs" />
          </div>
        </div>
      </div>

      <MetricGrid
        items={[
          { label: 'Contrast ratio', value: `${ratio.toFixed(2)}:1`, accent: true },
          { label: 'WCAG AA (Normal)', value: aaNormal ? 'Pass' : 'Fail' },
          { label: 'WCAG AA (Large)', value: aaLarge ? 'Pass' : 'Fail' },
          { label: 'WCAG AAA (Normal)', value: aaaNormal ? 'Pass' : 'Fail' },
        ]}
      />

      <div
        className="rounded-lg border border-[#dedbd3] dark:border-[#2a2a2d] p-8 space-y-3"
        style={{ backgroundColor: rgbToHex(...bgRgb), color: rgbToHex(...fgRgb) }}
      >
        <div className="font-display text-3xl font-medium">Quiet tools built for clarity.</div>
        <p className="text-sm max-w-2xl leading-relaxed">
          Body text preview at 14px. WCAG requires at least 4.5:1 for normal text (AA) and 7.0:1 for enhanced readability (AAA). Large text (24px+ or bold 19px+) passes AA at 3.0:1 and AAA at 4.5:1 ({aaaLarge ? 'AAA Large passes' : 'AAA Large fails'}).
        </p>
      </div>
    </div>
  );
}

export function GradientGeneratorTool() {
  const [kind, setKind] = useState<'linear' | 'radial' | 'conic'>('linear');
  const [angle, setAngle] = useState(135);
  const [c1, setC1] = useState('#e0592a');
  const [c2, setC2] = useState('#f59e0b');
  const [c3, setC3] = useState('#1d1b17');
  const [useThird, setUseThird] = useState(false);

  const stops = useThird ? `${c1}, ${c2}, ${c3}` : `${c1}, ${c2}`;
  const value =
    kind === 'linear'
      ? `linear-gradient(${angle}deg, ${stops})`
      : kind === 'radial'
      ? `radial-gradient(circle, ${stops})`
      : `conic-gradient(from ${angle}deg, ${stops})`;
  const cssRule = `background: ${value};`;

  return (
    <div className="space-y-4">
      <div
        className="h-52 rounded-lg border border-[#dedbd3] dark:border-[#2a2a2d]"
        style={{ background: value }}
      />
      <div className="lk-panel p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f4f2ee] dark:bg-[#17171a] p-0.5">
            {(['linear', 'radial', 'conic'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={`px-3 py-1 text-xs font-medium rounded capitalize cursor-pointer ${
                  kind === k
                    ? 'bg-white dark:bg-[#27272c] text-[#1d1b17] dark:text-[#ede7db] shadow-xs'
                    : 'text-[#665f52] dark:text-[#a29a8b]'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#5e584e] dark:text-[#a8a093] cursor-pointer">
            <input
              type="checkbox"
              checked={useThird}
              onChange={(e) => setUseThird(e.target.checked)}
              className="accent-[#e0592a]"
            />
            <span>Add 3rd color stop</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="flex items-center gap-2.5 text-xs font-mono">
            <input type="color" value={c1} onChange={(e) => setC1(e.target.value)} className="h-9 w-12 rounded cursor-pointer" />
            <span>{c1}</span>
          </label>
          <label className="flex items-center gap-2.5 text-xs font-mono">
            <input type="color" value={c2} onChange={(e) => setC2(e.target.value)} className="h-9 w-12 rounded cursor-pointer" />
            <span>{c2}</span>
          </label>
          {useThird && (
            <label className="flex items-center gap-2.5 text-xs font-mono">
              <input type="color" value={c3} onChange={(e) => setC3(e.target.value)} className="h-9 w-12 rounded cursor-pointer" />
              <span>{c3}</span>
            </label>
          )}
        </div>

        {kind !== 'radial' && (
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-[#5e584e] dark:text-[#a8a093]">Angle</span>
              <span className="font-mono tabular-nums">{angle}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="w-full accent-[#e0592a]"
            />
          </div>
        )}
      </div>

      <div className="lk-panel p-4 flex items-center justify-between gap-3">
        <code className="font-mono text-xs break-all">{cssRule}</code>
        <CopyButton text={cssRule} label="Copy CSS" />
      </div>
    </div>
  );
}

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <!-- Simple workshop mark -->
  <rect x="4" y="4" width="56" height="56" rx="14" fill="#e0592a" />
  <path d="M20 18v28h24" fill="none" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" />
  <circle cx="42" cy="22" r="5" fill="#ffffff" />
</svg>`;

export function SvgOptimizerTool() {
  const [svg, setSvg] = useState(SAMPLE_SVG);

  const optimized = useMemo(() => {
    return svg
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\s+/g, ' ')
      .replace(/>\s+</g, '><')
      .replace(/\s*\/>/g, '/>')
      .trim();
  }, [svg]);

  const origBytes = new Blob([svg]).size;
  const optBytes = new Blob([optimized]).size;
  const savings = origBytes > 0 ? Math.max(0, Math.round(((origBytes - optBytes) / origBytes) * 100)) : 0;
  const dataUri = optimized ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(optimized)}` : '';
  const cssBg = dataUri ? `background-image: url("${dataUri}");` : '';

  return (
    <div className="space-y-4">
      <MetricGrid
        items={[
          { label: 'Original size', value: formatBytes(origBytes) },
          { label: 'Optimized size', value: formatBytes(optBytes), accent: true },
          { label: 'Bytes saved', value: `${savings}%` },
          { label: 'Data URI length', value: `${dataUri.length} ch` },
        ]}
      />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-4">
        <div>
          <label className="lk-label" htmlFor="svg-in">Raw SVG markup</label>
          <textarea
            id="svg-in"
            value={svg}
            onChange={(e) => setSvg(e.target.value)}
            rows={8}
            spellCheck={false}
            className="lk-textarea font-mono text-xs"
          />
        </div>
        <div className="lk-panel p-4 flex flex-col items-center justify-center">
          <div className="text-xs text-[#665f52] dark:text-[#a29a8b] mb-3">Preview</div>
          {dataUri ? (
            <img src={dataUri} alt="SVG preview" className="w-24 h-24 object-contain" />
          ) : (
            <span className="text-xs text-[#665f52]">Empty</span>
          )}
        </div>
      </div>

      <div className="lk-panel p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#665f52] dark:text-[#a29a8b]">Minified SVG</span>
          <div className="flex items-center gap-2">
            <CopyButton text={optimized} label="Copy SVG" />
            <CopyButton text={cssBg} label="Copy CSS URI" />
            <DownloadButton label="Save .svg" onClick={() => downloadText(optimized, 'optimized.svg', 'image/svg+xml')} />
          </div>
        </div>
        <pre className="font-mono text-xs overflow-x-auto whitespace-pre-wrap break-all text-[#2f2b25] dark:text-[#d7d0c4]">
          {optimized}
        </pre>
      </div>
    </div>
  );
}
