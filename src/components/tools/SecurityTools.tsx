import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyButton, FileDropzone, MetricGrid, formatBytes } from './shared';

function generatePassword(
  length: number,
  opts: { upper: boolean; lower: boolean; digits: boolean; symbols: boolean }
): string {
  let pool = '';
  if (opts.upper) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (opts.lower) pool += 'abcdefghijklmnopqrstuvwxyz';
  if (opts.digits) pool += '0123456789';
  if (opts.symbols) pool += '!@#$%^&*()-_=+[]{}';
  if (!pool) pool = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const buf = new Uint32Array(length);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => pool[n % pool.length]).join('');
}

export function PasswordGeneratorTool() {
  const [length, setLength] = useState(20);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [batch, setBatch] = useState<string[]>(() =>
    Array.from({ length: 5 }, () =>
      generatePassword(20, { upper: true, lower: true, digits: true, symbols: true })
    )
  );

  const regen = (
    nextLen = length,
    nextOpts = { upper, lower, digits, symbols }
  ) => {
    setBatch(Array.from({ length: 5 }, () => generatePassword(nextLen, nextOpts)));
  };

  const poolSize =
    (upper ? 26 : 0) + (lower ? 26 : 0) + (digits ? 10 : 0) + (symbols ? 18 : 0) || 36;
  const entropy = Math.round(length * Math.log2(poolSize));
  const strength = entropy >= 90 ? 'Very strong' : entropy >= 64 ? 'Strong' : entropy >= 45 ? 'Moderate' : 'Weak';

  return (
    <div className="space-y-4">
      <div className="lk-panel p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="text-xs text-[#665f52] dark:text-[#a29a8b]">Primary password</div>
          <div className="mt-1 font-mono text-lg sm:text-xl font-medium text-[#1d1b17] dark:text-[#ede7db] break-all">
            {batch[0]}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button type="button" onClick={() => regen()} className="lk-btn-primary py-1.5 px-3.5 text-xs">
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Regenerate</span>
          </button>
          <CopyButton text={batch[0]} />
        </div>
      </div>

      <MetricGrid
        items={[
          { label: 'Entropy', value: `${entropy} bits`, accent: true },
          { label: 'Strength', value: strength },
          { label: 'Character pool', value: poolSize },
          { label: 'Length', value: `${length} chars` },
        ]}
      />

      <div className="lk-panel p-4 space-y-4">
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <label htmlFor="pw-len" className="text-[#5e584e] dark:text-[#a8a093] font-medium">Password length</label>
            <span className="font-mono tabular-nums">{length}</span>
          </div>
          <input
            id="pw-len"
            type="range"
            min={8}
            max={64}
            value={length}
            onChange={(e) => {
              const v = Number(e.target.value);
              setLength(v);
              regen(v);
            }}
            className="w-full accent-[#e0592a]"
          />
        </div>
        <div className="flex flex-wrap gap-5 text-xs text-[#2f2b25] dark:text-[#d7d0c4]">
          {[
            { label: 'Uppercase (A–Z)', checked: upper, set: setUpper, key: 'upper' as const },
            { label: 'Lowercase (a–z)', checked: lower, set: setLower, key: 'lower' as const },
            { label: 'Numbers (0–9)', checked: digits, set: setDigits, key: 'digits' as const },
            { label: 'Symbols (!@#$…)', checked: symbols, set: setSymbols, key: 'symbols' as const },
          ].map((opt) => (
            <label key={opt.key} className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={opt.checked}
                onChange={(e) => {
                  const next = { upper, lower, digits, symbols, [opt.key]: e.target.checked };
                  opt.set(e.target.checked);
                  regen(length, next);
                }}
                className="accent-[#e0592a]"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="lk-panel divide-y divide-[#ece9e2] dark:divide-[#202024]">
        <div className="px-4 py-2 text-xs font-medium text-[#665f52] dark:text-[#a29a8b]">Additional generated options</div>
        {batch.slice(1).map((pw, idx) => (
          <div key={`${pw}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <span className="font-mono text-sm truncate">{pw}</span>
            <CopyButton text={pw} className="py-1 px-2.5" />
          </div>
        ))}
      </div>
    </div>
  );
}

const HASH_ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;

async function digestBuffer(buf: ArrayBuffer, algo: string): Promise<string> {
  const digest = await crypto.subtle.digest(algo, buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function HashGeneratorTool() {
  const [text, setText] = useState('ToolsKit hashes files and text directly in Web Crypto.');
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(null);
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (fileInfo) return;
    let active = true;
    const buf = new TextEncoder().encode(text).buffer as ArrayBuffer;
    Promise.all(HASH_ALGOS.map(async (a) => [a, await digestBuffer(buf, a)] as const)).then(
      (entries) => {
        if (active) setHashes(Object.fromEntries(entries));
      }
    );
    return () => {
      active = false;
    };
  }, [text, fileInfo]);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setBusy(true);
    setFileInfo({ name: file.name, size: file.size });
    const buf = await file.arrayBuffer();
    const entries = await Promise.all(HASH_ALGOS.map(async (a) => [a, await digestBuffer(buf, a)] as const));
    setHashes(Object.fromEntries(entries));
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="lk-label" htmlFor="hash-in">Text input</label>
          <textarea
            id="hash-in"
            value={text}
            onChange={(e) => {
              setFileInfo(null);
              setText(e.target.value);
            }}
            rows={5}
            className="lk-textarea font-mono text-[13px]"
            placeholder="Type or paste text to hash…"
          />
        </div>
        <div>
          <div className="lk-label">Or hash a local file</div>
          <FileDropzone
            title={fileInfo ? `${fileInfo.name} (${formatBytes(fileInfo.size)})` : 'Drop a file to compute checksums'}
            subtitle="Computed locally with Web Crypto API — never uploaded"
            onFiles={handleFile}
          />
        </div>
      </div>

      <div className="lk-panel divide-y divide-[#ece9e2] dark:divide-[#202024]">
        {HASH_ALGOS.map((algo) => (
          <div key={algo} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-[#665f52] dark:text-[#a29a8b] mb-1">{algo}</div>
              <div className="font-mono text-xs break-all text-[#1d1b17] dark:text-[#ede7db]">
                {busy ? 'Computing…' : hashes[algo] || '—'}
              </div>
            </div>
            <CopyButton text={hashes[algo] || ''} disabled={busy || !hashes[algo]} />
          </div>
        ))}
      </div>
    </div>
  );
}

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfMDE5MyIsIm5hbWUiOiJEYW5pZWwgS2ltIiwicm9sZSI6ImVkaXRvciIsImlhdCI6MTczNTUyMDAwMCwiZXhwIjoxODMwMDAwMDAwfQ.signature_placeholder_not_verified';

function decodeBase64Url(part: string): string {
  let norm = part.replace(/-/g, '+').replace(/_/g, '/');
  while (norm.length % 4 !== 0) norm += '=';
  const bin = atob(norm);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function JwtDecoderTool() {
  const [token, setToken] = useState(SAMPLE_JWT);

  const decoded = useMemo(() => {
    const parts = token.trim().split('.');
    if (parts.length < 2) return { error: 'JWT must have at least header and payload separated by dots.' };
    try {
      const header = JSON.parse(decodeBase64Url(parts[0]));
      const payload = JSON.parse(decodeBase64Url(parts[1]));
      const exp = typeof payload.exp === 'number' ? payload.exp * 1000 : null;
      const expired = exp ? Date.now() > exp : false;
      return {
        error: '',
        headerStr: JSON.stringify(header, null, 2),
        payloadStr: JSON.stringify(payload, null, 2),
        sig: parts[2] || '',
        expDate: exp ? new Date(exp).toUTCString() : 'None',
        expired,
      };
    } catch {
      return { error: 'Could not decode Base64URL header or payload JSON.' };
    }
  }, [token]);

  return (
    <div className="space-y-4">
      <div>
        <label className="lk-label" htmlFor="jwt-in">Encoded JWT token (decoded locally, signature not verified)</label>
        <textarea
          id="jwt-in"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          rows={4}
          spellCheck={false}
          className="lk-textarea font-mono text-xs break-all"
        />
      </div>

      {decoded.error ? (
        <div className="rounded-md border border-[#b52a2a]/40 bg-[#b52a2a]/5 dark:bg-[#ff7a6b]/10 p-4 text-xs text-[#991b1b] dark:text-[#ff9c90]">
          {decoded.error}
        </div>
      ) : (
        <>
          <MetricGrid
            items={[
              { label: 'Structure', value: 'Valid JWT' },
              { label: 'Expiry status', value: decoded.expDate === 'None' ? 'No exp' : decoded.expired ? 'Expired' : 'Active', accent: Boolean(decoded.expired) },
              { label: 'Expiration', value: decoded.expDate && decoded.expDate !== 'None' ? new Date(decoded.expDate).toISOString().slice(0, 10) : '—' },
              { label: 'Signature part', value: decoded.sig ? `${decoded.sig.length} chars` : 'Missing' },
            ]}
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="lk-panel p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#665f52] dark:text-[#a29a8b]">Header</span>
                <CopyButton text={decoded.headerStr || ''} className="py-1 px-2 text-[11px]" />
              </div>
              <pre className="font-mono text-xs overflow-x-auto leading-relaxed">{decoded.headerStr}</pre>
            </div>
            <div className="lk-panel p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#665f52] dark:text-[#a29a8b]">Payload</span>
                <CopyButton text={decoded.payloadStr || ''} className="py-1 px-2 text-[11px]" />
              </div>
              <pre className="font-mono text-xs overflow-x-auto leading-relaxed">{decoded.payloadStr}</pre>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
