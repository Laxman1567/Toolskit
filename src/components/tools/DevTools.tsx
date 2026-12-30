import React, { useMemo, useState, useEffect } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { CopyButton, DownloadButton, MetricGrid, downloadText, formatBytes } from './shared';

const SAMPLE_JSON = `{
  "workspace": "ToolsKit",
  "processing": "in-browser",
  "categories": ["PDF", "Image", "Data", "Developer"],
  "privacy": {
    "uploads": false,
    "tracking": false,
    "offlineReady": true
  },
  "version": 1
}`;

export function JsonFormatterTool() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState<number>(2);
  const [sortKeys, setSortKeys] = useState(false);

  const result = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) {
      return { valid: true, formatted: '', error: '', keys: 0, depth: 0, bytes: 0 };
    }
    try {
      const parsed = JSON.parse(trimmed);
      const sortObj = (val: unknown): unknown => {
        if (Array.isArray(val)) return val.map(sortObj);
        if (val && typeof val === 'object') {
          return Object.keys(val as Record<string, unknown>)
            .sort()
            .reduce<Record<string, unknown>>((acc, k) => {
              acc[k] = sortObj((val as Record<string, unknown>)[k]);
              return acc;
            }, {});
        }
        return val;
      };
      const normalized = sortKeys ? sortObj(parsed) : parsed;
      const formatted = JSON.stringify(normalized, null, indent === 0 ? undefined : indent);

      let keys = 0;
      let maxDepth = 0;
      const walk = (v: unknown, d: number) => {
        maxDepth = Math.max(maxDepth, d);
        if (Array.isArray(v)) {
          v.forEach((item) => walk(item, d + 1));
        } else if (v && typeof v === 'object') {
          const entries = Object.entries(v as Record<string, unknown>);
          keys += entries.length;
          entries.forEach(([, val]) => walk(val, d + 1));
        }
      };
      walk(parsed, 1);

      return {
        valid: true,
        formatted,
        error: '',
        keys,
        depth: maxDepth,
        bytes: new Blob([formatted]).size,
      };
    } catch (err) {
      return {
        valid: false,
        formatted: '',
        error: err instanceof Error ? err.message : 'Invalid JSON',
        keys: 0,
        depth: 0,
        bytes: 0,
      };
    }
  }, [input, indent, sortKeys]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f4f2ee] dark:bg-[#17171a] p-0.5">
            {[
              { label: '2 spaces', value: 2 },
              { label: '4 spaces', value: 4 },
              { label: 'Minify', value: 0 },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setIndent(opt.value)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  indent === opt.value
                    ? 'bg-white dark:bg-[#27272c] text-[#1d1b17] dark:text-[#ede7db] shadow-xs'
                    : 'text-[#665f52] dark:text-[#a29a8b] hover:text-[#1d1b17] dark:hover:text-[#ede7db]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#5e584e] dark:text-[#a8a093] cursor-pointer ml-1">
            <input
              type="checkbox"
              checked={sortKeys}
              onChange={(e) => setSortKeys(e.target.checked)}
              className="accent-[#e0592a]"
            />
            <span>Sort keys A–Z</span>
          </label>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_JSON)}
            className="lk-btn-secondary py-1.5 px-3 text-xs"
          >
            Load sample
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            className="lk-btn-secondary py-1.5 px-3 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
          <CopyButton text={result.formatted} disabled={!result.valid} />
          <DownloadButton
            label="Export JSON"
            disabled={!result.valid || !result.formatted}
            onClick={() => downloadText(result.formatted, 'formatted.json', 'application/json')}
          />
        </div>
      </div>

      <MetricGrid
        items={[
          { label: 'Status', value: !input.trim() ? 'Empty' : result.valid ? 'Valid' : 'Error', accent: !result.valid },
          { label: 'Keys', value: result.keys },
          { label: 'Max depth', value: result.depth },
          { label: 'Output size', value: formatBytes(result.bytes) },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="lk-label" htmlFor="json-in">Input JSON</label>
          <textarea
            id="json-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={16}
            spellCheck={false}
            className="lk-textarea font-mono text-[13px] leading-relaxed"
            placeholder="Paste raw JSON here…"
          />
        </div>
        <div>
          <label className="lk-label" htmlFor="json-out">Formatted output</label>
          {result.valid ? (
            <textarea
              id="json-out"
              readOnly
              value={result.formatted}
              rows={16}
              spellCheck={false}
              className="lk-textarea font-mono text-[13px] leading-relaxed bg-[#f8f7f4] dark:bg-[#0e0e10]"
              placeholder="Output appears here…"
            />
          ) : (
            <div className="rounded-md border border-[#b52a2a]/40 bg-[#b52a2a]/5 dark:bg-[#ff7a6b]/10 p-4 text-sm text-[#991b1b] dark:text-[#ff9c90] font-mono">
              <div className="font-sans font-semibold mb-1">JSON syntax error</div>
              <p className="break-words text-xs">{result.error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Base64Tool() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [urlSafe, setUrlSafe] = useState(false);
  const [input, setInput] = useState('ToolsKit runs 100% locally in your browser.');

  const { output, error } = useMemo(() => {
    if (!input) return { output: '', error: '' };
    try {
      if (mode === 'encode') {
        const bytes = new TextEncoder().encode(input);
        let bin = '';
        bytes.forEach((b) => {
          bin += String.fromCharCode(b);
        });
        let encoded = btoa(bin);
        if (urlSafe) {
          encoded = encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        }
        return { output: encoded, error: '' };
      }
      let norm = input.trim().replace(/\s+/g, '');
      if (urlSafe) {
        norm = norm.replace(/-/g, '+').replace(/_/g, '/');
      }
      while (norm.length % 4 !== 0) norm += '=';
      const bin = atob(norm);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      return { output: new TextDecoder('utf-8', { fatal: false }).decode(bytes), error: '' };
    } catch {
      return { output: '', error: 'Input is not valid Base64 data.' };
    }
  }, [input, mode, urlSafe]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f4f2ee] dark:bg-[#17171a] p-0.5">
            {(['encode', 'decode'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  if (m !== mode && output && !error) {
                    setInput(output);
                  }
                  setMode(m);
                }}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer capitalize ${
                  mode === m
                    ? 'bg-white dark:bg-[#27272c] text-[#1d1b17] dark:text-[#ede7db] shadow-xs'
                    : 'text-[#665f52] dark:text-[#a29a8b]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#5e584e] dark:text-[#a8a093] cursor-pointer">
            <input
              type="checkbox"
              checked={urlSafe}
              onChange={(e) => setUrlSafe(e.target.checked)}
              className="accent-[#e0592a]"
            />
            <span>URL-safe alphabet</span>
          </label>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton text={output} disabled={!output} />
          <DownloadButton
            label="Save TXT"
            disabled={!output}
            onClick={() => downloadText(output, mode === 'encode' ? 'encoded.txt' : 'decoded.txt')}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="lk-label" htmlFor="b64-in">
            {mode === 'encode' ? 'Plain text (UTF-8)' : 'Base64 string'}
          </label>
          <textarea
            id="b64-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={10}
            spellCheck={false}
            className="lk-textarea font-mono text-[13px]"
          />
        </div>
        <div>
          <label className="lk-label" htmlFor="b64-out">
            {mode === 'encode' ? 'Encoded Base64' : 'Decoded text'}
          </label>
          {error ? (
            <div className="rounded-md border border-[#b52a2a]/40 bg-[#b52a2a]/5 dark:bg-[#ff7a6b]/10 p-4 text-xs text-[#991b1b] dark:text-[#ff9c90]">
              {error}
            </div>
          ) : (
            <textarea
              id="b64-out"
              readOnly
              value={output}
              rows={10}
              spellCheck={false}
              className="lk-textarea font-mono text-[13px] bg-[#f8f7f4] dark:bg-[#0e0e10]"
            />
          )}
        </div>
      </div>
    </div>
  );
}

export function UrlEncoderTool() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [input, setInput] = useState('https://toolskit.app/tools/json-formatter/?q=hello world&tab=output');

  const output = useMemo(() => {
    try {
      return mode === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input);
    } catch {
      return 'Invalid percent-encoded string.';
    }
  }, [input, mode]);

  const parsedUrl = useMemo(() => {
    try {
      const u = new URL(input.trim());
      return {
        protocol: u.protocol,
        host: u.host,
        pathname: u.pathname,
        hash: u.hash,
        params: Array.from(u.searchParams.entries()),
      };
    } catch {
      return null;
    }
  }, [input]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f4f2ee] dark:bg-[#17171a] p-0.5">
          {(['encode', 'decode'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-3 py-1 text-xs font-medium rounded capitalize cursor-pointer ${
                mode === m
                  ? 'bg-white dark:bg-[#27272c] text-[#1d1b17] dark:text-[#ede7db] shadow-xs'
                  : 'text-[#665f52] dark:text-[#a29a8b]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <CopyButton text={output} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="lk-label" htmlFor="url-in">Input URL or text</label>
          <textarea
            id="url-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={5}
            spellCheck={false}
            className="lk-textarea font-mono text-[13px]"
          />
        </div>
        <div>
          <label className="lk-label" htmlFor="url-out">
            {mode === 'encode' ? 'Encoded component' : 'Decoded component'}
          </label>
          <textarea
            id="url-out"
            readOnly
            value={output}
            rows={5}
            spellCheck={false}
            className="lk-textarea font-mono text-[13px] bg-[#f8f7f4] dark:bg-[#0e0e10]"
          />
        </div>
      </div>

      {parsedUrl && (
        <div className="lk-panel p-4 space-y-3">
          <h3 className="text-sm font-semibold text-[#1d1b17] dark:text-[#ede7db]">Parsed URL components</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div className="flex justify-between border-b border-[#ece9e2] dark:border-[#202024] pb-1.5">
              <span className="text-[#665f52] dark:text-[#a29a8b]">Protocol</span>
              <span className="font-mono">{parsedUrl.protocol}</span>
            </div>
            <div className="flex justify-between border-b border-[#ece9e2] dark:border-[#202024] pb-1.5">
              <span className="text-[#665f52] dark:text-[#a29a8b]">Host</span>
              <span className="font-mono">{parsedUrl.host}</span>
            </div>
            <div className="flex justify-between border-b border-[#ece9e2] dark:border-[#202024] pb-1.5 sm:col-span-2">
              <span className="text-[#665f52] dark:text-[#a29a8b]">Path</span>
              <span className="font-mono truncate max-w-[70%]">{parsedUrl.pathname}</span>
            </div>
          </div>
          {parsedUrl.params.length > 0 && (
            <div className="pt-1">
              <div className="text-xs text-[#665f52] dark:text-[#a29a8b] mb-2">Query parameters</div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-[#e3e0d8] dark:border-[#242427] text-[#665f52] dark:text-[#a29a8b]">
                      <th className="py-1.5 pr-4 font-medium">Key</th>
                      <th className="py-1.5 font-medium">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedUrl.params.map(([k, v], i) => (
                      <tr key={`${k}-${i}`} className="border-b border-[#f0ede6] dark:border-[#1c1c20] last:border-0">
                        <td className="py-1.5 pr-4 font-mono text-[#b0401a] dark:text-[#ff8b5e]">{k}</td>
                        <td className="py-1.5 font-mono">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const REGEX_PRESETS = [
  { label: 'Emails', pattern: '[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}', flags: 'gi' },
  { label: 'URLs', pattern: 'https?:\\/\\/[^\\s]+', flags: 'gi' },
  { label: 'Hex colors', pattern: '#(?:[0-9a-fA-F]{3}){1,2}\\b', flags: 'g' },
  { label: 'Dates (YYYY-MM-DD)', pattern: '\\b(\\d{4})-(\\d{2})-(\\d{2})\\b', flags: 'g' },
];

export function RegexTesterTool() {
  const [pattern, setPattern] = useState('[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}');
  const [flags, setFlags] = useState('gi');
  const [sample, setSample] = useState(
    'Reach our team at hello@example.com or support@toolskit.app.\nBackup date: 2026-12-30. Theme accent: #34f587.\nDocs: https://toolskit.app/tools/regex-tester/'
  );

  const analysis = useMemo(() => {
    if (!pattern) return { error: '', matches: [] as { match: string; index: number; groups: string[] }[], segments: [{ text: sample, hit: false }] };
    try {
      const safeFlags = flags.includes('g') ? flags : `${flags}g`;
      const re = new RegExp(pattern, safeFlags);
      const matches: { match: string; index: number; groups: string[] }[] = [];
      const segments: { text: string; hit: boolean }[] = [];
      let last = 0;
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = re.exec(sample)) !== null && guard < 250) {
        guard += 1;
        if (m.index > last) segments.push({ text: sample.slice(last, m.index), hit: false });
        segments.push({ text: m[0], hit: true });
        matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
        last = m.index + m[0].length;
        if (m[0].length === 0) re.lastIndex += 1;
      }
      if (last < sample.length) segments.push({ text: sample.slice(last), hit: false });
      return { error: '', matches, segments };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Invalid regular expression',
        matches: [],
        segments: [{ text: sample, hit: false }],
      };
    }
  }, [pattern, flags, sample]);

  const toggleFlag = (f: string) => {
    setFlags((prev) => (prev.includes(f) ? prev.replace(f, '') : `${prev}${f}`));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-[#665f52] dark:text-[#a29a8b] mr-1">Presets:</span>
        {REGEX_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setPattern(p.pattern);
              setFlags(p.flags);
            }}
            className="lk-btn-secondary py-1 px-2.5 text-xs"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-end">
        <div>
          <label className="lk-label" htmlFor="rx-pattern">Regular expression</label>
          <input
            id="rx-pattern"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            spellCheck={false}
            className="lk-input font-mono text-[13px]"
          />
        </div>
        <div>
          <span className="lk-label">Flags</span>
          <div className="inline-flex rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f4f2ee] dark:bg-[#17171a] p-0.5">
            {['g', 'i', 'm', 's'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => toggleFlag(f)}
                className={`w-8 py-1 text-xs font-mono font-medium rounded cursor-pointer ${
                  flags.includes(f)
                    ? 'bg-white dark:bg-[#27272c] text-[#b0401a] dark:text-[#ff8b5e] shadow-xs'
                    : 'text-[#665f52] dark:text-[#a29a8b]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {analysis.error && (
        <div className="rounded-md border border-[#b52a2a]/40 bg-[#b52a2a]/5 dark:bg-[#ff7a6b]/10 px-4 py-2.5 text-xs text-[#991b1b] dark:text-[#ff9c90] font-mono">
          {analysis.error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="lk-label" htmlFor="rx-text">Test string</label>
          <textarea
            id="rx-text"
            value={sample}
            onChange={(e) => setSample(e.target.value)}
            rows={9}
            spellCheck={false}
            className="lk-textarea font-mono text-[13px] leading-relaxed"
          />
        </div>
        <div>
          <div className="lk-label">Highlighted matches ({analysis.matches.length})</div>
          <div className="min-h-[214px] rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f8f7f4] dark:bg-[#0e0e10] p-3.5 font-mono text-[13px] leading-relaxed whitespace-pre-wrap break-words">
            {analysis.segments.map((seg, idx) =>
              seg.hit ? (
                <mark
                  key={idx}
                  className="bg-[#e0592a]/25 text-[#1d1b17] dark:text-[#fff3ec] rounded-xs px-0.5"
                >
                  {seg.text}
                </mark>
              ) : (
                <span key={idx}>{seg.text}</span>
              )
            )}
          </div>
        </div>
      </div>

      {analysis.matches.length > 0 && (
        <div className="lk-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f6f4ef] dark:bg-[#16161a] border-b border-[#e3e0d8] dark:border-[#242427]">
                <tr>
                  <th className="py-2 px-4 font-medium text-[#665f52] dark:text-[#a29a8b]">#</th>
                  <th className="py-2 px-4 font-medium text-[#665f52] dark:text-[#a29a8b]">Match</th>
                  <th className="py-2 px-4 font-medium text-[#665f52] dark:text-[#a29a8b]">Index</th>
                  <th className="py-2 px-4 font-medium text-[#665f52] dark:text-[#a29a8b]">Capture groups</th>
                </tr>
              </thead>
              <tbody>
                {analysis.matches.slice(0, 30).map((m, i) => (
                  <tr key={i} className="border-b border-[#f0ede6] dark:border-[#1c1c20] last:border-0">
                    <td className="py-2 px-4 font-mono tabular-nums text-[#665f52] dark:text-[#a29a8b]">{i + 1}</td>
                    <td className="py-2 px-4 font-mono text-[#1d1b17] dark:text-[#ede7db]">{m.match}</td>
                    <td className="py-2 px-4 font-mono tabular-nums text-[#665f52] dark:text-[#a29a8b]">{m.index}</td>
                    <td className="py-2 px-4 font-mono text-[#665f52] dark:text-[#a29a8b]">
                      {m.groups.length > 0 ? m.groups.join(' · ') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function makeUuidV4(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const h = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function makeShortId(len = 16): string {
  const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export function UuidGeneratorTool() {
  const [kind, setKind] = useState<'uuid' | 'compact' | 'token'>('uuid');
  const [count, setCount] = useState(8);
  const [upper, setUpper] = useState(false);
  const [ids, setIds] = useState<string[]>(() => Array.from({ length: 8 }, () => makeUuidV4()));

  const regenerate = (nextKind = kind, nextCount = count, nextUpper = upper) => {
    const out = Array.from({ length: nextCount }, () => {
      if (nextKind === 'uuid') return nextUpper ? makeUuidV4().toUpperCase() : makeUuidV4();
      if (nextKind === 'compact') {
        const v = makeUuidV4().replace(/-/g, '');
        return nextUpper ? v.toUpperCase() : v;
      }
      return makeShortId(21);
    });
    setIds(out);
  };

  const joined = ids.join('\n');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f4f2ee] dark:bg-[#17171a] p-0.5">
            {[
              { id: 'uuid', label: 'UUID v4' },
              { id: 'compact', label: 'Hex 32' },
              { id: 'token', label: 'Short ID (21)' },
            ].map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => {
                  const next = k.id as 'uuid' | 'compact' | 'token';
                  setKind(next);
                  regenerate(next, count, upper);
                }}
                className={`px-3 py-1 text-xs font-medium rounded cursor-pointer whitespace-nowrap ${
                  kind === k.id
                    ? 'bg-white dark:bg-[#27272c] text-[#1d1b17] dark:text-[#ede7db] shadow-xs'
                    : 'text-[#665f52] dark:text-[#a29a8b]'
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#5e584e] dark:text-[#a8a093]">
            <span>Count</span>
            <input
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => {
                const v = Math.min(100, Math.max(1, Number(e.target.value) || 1));
                setCount(v);
                regenerate(kind, v, upper);
              }}
              className="lk-input w-20 py-1 text-xs font-mono tabular-nums"
            />
          </label>
          {kind !== 'token' && (
            <label className="inline-flex items-center gap-2 text-xs text-[#5e584e] dark:text-[#a8a093] cursor-pointer">
              <input
                type="checkbox"
                checked={upper}
                onChange={(e) => {
                  setUpper(e.target.checked);
                  regenerate(kind, count, e.target.checked);
                }}
                className="accent-[#e0592a]"
              />
              <span>Uppercase</span>
            </label>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => regenerate()} className="lk-btn-primary py-1.5 px-3.5 text-xs">
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Generate</span>
          </button>
          <CopyButton text={joined} label="Copy all" />
          <DownloadButton label="Download TXT" onClick={() => downloadText(joined, 'ids.txt')} />
        </div>
      </div>

      <div className="lk-panel divide-y divide-[#ece9e2] dark:divide-[#202024]">
        {ids.map((id, i) => (
          <div key={`${id}-${i}`} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-xs font-mono tabular-nums text-[#787166] dark:text-[#7f796f] w-6">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="font-mono text-sm text-[#1d1b17] dark:text-[#ede7db] truncate">{id}</span>
            </div>
            <CopyButton text={id} className="py-1 px-2.5" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function UnixTimestampTool() {
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  const [epochInput, setEpochInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [dateInput, setDateInput] = useState(() => new Date().toISOString().slice(0, 16));

  useEffect(() => {
    const id = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  const parsedFromEpoch = useMemo(() => {
    const num = Number(epochInput.trim());
    if (!Number.isFinite(num) || epochInput.trim() === '') return null;
    const ms = Math.abs(num) > 1e12 ? num : num * 1000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return null;
    const diffSec = Math.round((Date.now() - ms) / 1000);
    const abs = Math.abs(diffSec);
    const rel =
      abs < 60
        ? `${abs}s ${diffSec >= 0 ? 'ago' : 'from now'}`
        : abs < 3600
        ? `${Math.round(abs / 60)}m ${diffSec >= 0 ? 'ago' : 'from now'}`
        : abs < 86400
        ? `${Math.round(abs / 3600)}h ${diffSec >= 0 ? 'ago' : 'from now'}`
        : `${Math.round(abs / 86400)}d ${diffSec >= 0 ? 'ago' : 'from now'}`;
    return {
      iso: d.toISOString(),
      utc: d.toUTCString(),
      local: d.toLocaleString(),
      relative: rel,
      unit: Math.abs(num) > 1e12 ? 'milliseconds' : 'seconds',
    };
  }, [epochInput]);

  const parsedFromDate = useMemo(() => {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return null;
    return {
      sec: Math.floor(d.getTime() / 1000),
      ms: d.getTime(),
      iso: d.toISOString(),
    };
  }, [dateInput]);

  return (
    <div className="space-y-4">
      <div className="lk-panel p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-[#665f52] dark:text-[#a29a8b]">Current Unix timestamp (seconds)</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#b0401a] dark:text-[#ff8b5e]">
            {nowSec}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEpochInput(String(nowSec))}
            className="lk-btn-secondary py-1.5 px-3 text-xs"
          >
            Use current
          </button>
          <CopyButton text={String(nowSec)} label="Copy epoch" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="lk-panel p-4 space-y-3">
          <label className="lk-label" htmlFor="ts-epoch">Epoch timestamp to date</label>
          <input
            id="ts-epoch"
            value={epochInput}
            onChange={(e) => setEpochInput(e.target.value)}
            className="lk-input font-mono tabular-nums"
            placeholder="e.g. 1767096000"
          />
          {parsedFromEpoch ? (
            <div className="space-y-2 text-xs pt-2">
              {[
                ['Detected unit', parsedFromEpoch.unit],
                ['ISO 8601', parsedFromEpoch.iso],
                ['UTC string', parsedFromEpoch.utc],
                ['Local time', parsedFromEpoch.local],
                ['Relative', parsedFromEpoch.relative],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-[#ece9e2] dark:border-[#202024] pb-1.5 last:border-0">
                  <span className="text-[#665f52] dark:text-[#a29a8b] shrink-0">{k}</span>
                  <span className="font-mono text-right break-all">{v}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#665f52] dark:text-[#a29a8b]">Enter a valid Unix timestamp in seconds or milliseconds.</p>
          )}
        </div>

        <div className="lk-panel p-4 space-y-3">
          <label className="lk-label" htmlFor="ts-date">Date &amp; time to epoch</label>
          <input
            id="ts-date"
            type="datetime-local"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            className="lk-input font-mono"
          />
          {parsedFromDate && (
            <div className="space-y-2 text-xs pt-2">
              {[
                ['Seconds', String(parsedFromDate.sec)],
                ['Milliseconds', String(parsedFromDate.ms)],
                ['ISO 8601', parsedFromDate.iso],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-3 border-b border-[#ece9e2] dark:border-[#202024] pb-1.5 last:border-0">
                  <span className="text-[#665f52] dark:text-[#a29a8b]">{k}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono tabular-nums">{v}</span>
                    <CopyButton text={v} label="Copy" className="py-0.5 px-2 text-[11px]" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
