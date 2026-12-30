import React, { useMemo, useState } from 'react';
import { CopyButton, DownloadButton, MetricGrid, downloadText } from './shared';

function splitWords(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_\-.]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function CaseConverterTool() {
  const [input, setInput] = useState('ToolsKit runs every tool directly inside your browser');

  const transforms = useMemo(() => {
    const words = splitWords(input);
    const title = input.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
    const sentence = input
      .toLowerCase()
      .replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());
    const camel = words
      .map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()))
      .join('');
    const pascal = words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join('');
    const snake = words.map((w) => w.toLowerCase()).join('_');
    const kebab = words.map((w) => w.toLowerCase()).join('-');
    const constant = words.map((w) => w.toUpperCase()).join('_');
    const alternating = input
      .split('')
      .map((c, i) => (i % 2 === 0 ? c.toLowerCase() : c.toUpperCase()))
      .join('');

    return [
      { label: 'Sentence case', value: sentence },
      { label: 'lower case', value: input.toLowerCase() },
      { label: 'UPPER CASE', value: input.toUpperCase() },
      { label: 'Title Case', value: title },
      { label: 'camelCase', value: camel },
      { label: 'PascalCase', value: pascal },
      { label: 'snake_case', value: snake },
      { label: 'kebab-case', value: kebab },
      { label: 'CONSTANT_CASE', value: constant },
      { label: 'aLtErNaTiNg cAsE', value: alternating },
    ];
  }, [input]);

  return (
    <div className="space-y-4">
      <div>
        <label className="lk-label" htmlFor="case-in">Input text</label>
        <textarea
          id="case-in"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={4}
          className="lk-textarea"
          placeholder="Type or paste text to transform…"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {transforms.map((t) => (
          <div key={t.label} className="lk-panel p-3.5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#665f52] dark:text-[#a29a8b]">{t.label}</span>
              <CopyButton text={t.value} className="py-1 px-2 text-[11px]" />
            </div>
            <div className="font-mono text-sm text-[#1d1b17] dark:text-[#ede7db] break-words min-h-[1.25rem]">
              {t.value || '—'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function WordCounterTool() {
  const [text, setText] = useState(
    'Privacy-first tools run locally inside your web browser. Your documents, photos, spreadsheets, and code stay on your device from start to finish.\n\nNo uploads, no waiting queues, and no account walls. Open a tool, drop your file, adjust settings, and download the result instantly.'
  );

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length : 0;
    const readingMin = words > 0 ? Math.max(1, Math.ceil(words / 225)) : 0;
    const speakingMin = words > 0 ? Math.max(1, Math.ceil(words / 140)) : 0;

    const freq = new Map<string, number>();
    const stop = new Set(['the', 'and', 'to', 'of', 'a', 'in', 'for', 'on', 'is', 'with', 'from', 'your', 'no', 'at', 'by', 'or']);
    if (trimmed) {
      trimmed
        .toLowerCase()
        .replace(/[^a-z0-9\s'-]/g, ' ')
        .split(/\s+/)
        .forEach((w) => {
          if (w.length > 2 && !stop.has(w)) {
            freq.set(w, (freq.get(w) || 0) + 1);
          }
        });
    }
    const topWords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return { words, chars, charsNoSpace, sentences, paragraphs, readingMin, speakingMin, topWords };
  }, [text]);

  return (
    <div className="space-y-4">
      <MetricGrid
        items={[
          { label: 'Words', value: stats.words, accent: true },
          { label: 'Characters', value: stats.chars },
          { label: 'Sentences', value: stats.sentences },
          { label: 'Paragraphs', value: stats.paragraphs },
        ]}
      />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-4">
        <div>
          <label className="lk-label" htmlFor="wc-in">Text content</label>
          <textarea
            id="wc-in"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={13}
            className="lk-textarea leading-relaxed"
            placeholder="Start typing or paste text here…"
          />
          <div className="mt-2 flex items-center gap-4 text-xs text-[#665f52] dark:text-[#a29a8b] tabular-nums">
            <span>Characters (no spaces): {stats.charsNoSpace}</span>
            <span aria-hidden="true">·</span>
            <span>Reading time: ~{stats.readingMin} min</span>
            <span aria-hidden="true">·</span>
            <span>Speaking time: ~{stats.speakingMin} min</span>
          </div>
        </div>
        <div className="lk-panel p-4 h-fit">
          <h3 className="text-sm font-semibold mb-3">Top keywords</h3>
          {stats.topWords.length === 0 ? (
            <p className="text-xs text-[#665f52] dark:text-[#a29a8b]">Add text to analyze keyword density.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {stats.topWords.map(([word, cnt]) => (
                <li key={word} className="flex items-center justify-between border-b border-[#f0ede6] dark:border-[#1c1c20] pb-1.5 last:border-0">
                  <span className="font-mono text-[#1d1b17] dark:text-[#ede7db]">{word}</span>
                  <span className="font-mono tabular-nums text-[#665f52] dark:text-[#a29a8b]">{cnt}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

interface DiffLine {
  type: 'same' | 'add' | 'del';
  text: string;
}

function computeLineDiff(a: string, b: string): DiffLine[] {
  const A = a.split('\n');
  const B = b.split('\n');
  const m = A.length;
  const n = B.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = A[i] === B[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (A[i] === B[j]) {
      out.push({ type: 'same', text: A[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ type: 'del', text: A[i] });
      i++;
    } else {
      out.push({ type: 'add', text: B[j] });
      j++;
    }
  }
  while (i < m) out.push({ type: 'del', text: A[i++] });
  while (j < n) out.push({ type: 'add', text: B[j++] });
  return out;
}

export function TextDiffTool() {
  const [original, setOriginal] = useState(
    'name: ToolsKit\nmode: cloud\nuploads: required\noffline: false\ncategories: 10'
  );
  const [modified, setModified] = useState(
    'name: ToolsKit\nmode: browser-local\nuploads: none\noffline: true\ncategories: 10'
  );

  const lines = useMemo(() => computeLineDiff(original, modified), [original, modified]);
  const added = lines.filter((l) => l.type === 'add').length;
  const removed = lines.filter((l) => l.type === 'del').length;
  const unchanged = lines.filter((l) => l.type === 'same').length;

  const patch = useMemo(
    () =>
      lines
        .map((l) => `${l.type === 'add' ? '+' : l.type === 'del' ? '-' : ' '} ${l.text}`)
        .join('\n'),
    [lines]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <span className="text-[#2d7a43] dark:text-[#7fc98f]">+{added} added</span>
          <span className="text-[#b52a2a] dark:text-[#ff7a6b]">−{removed} removed</span>
          <span className="text-[#665f52] dark:text-[#a29a8b]">{unchanged} unchanged</span>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton text={patch} label="Copy diff" />
          <DownloadButton label="Export patch" onClick={() => downloadText(patch, 'changes.diff')} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="lk-label" htmlFor="diff-a">Original text</label>
          <textarea
            id="diff-a"
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
            rows={7}
            spellCheck={false}
            className="lk-textarea font-mono text-[13px]"
          />
        </div>
        <div>
          <label className="lk-label" htmlFor="diff-b">Modified text</label>
          <textarea
            id="diff-b"
            value={modified}
            onChange={(e) => setModified(e.target.value)}
            rows={7}
            spellCheck={false}
            className="lk-textarea font-mono text-[13px]"
          />
        </div>
      </div>

      <div className="lk-panel overflow-hidden">
        <div className="px-4 py-2 border-b border-[#e3e0d8] dark:border-[#242427] text-xs font-medium text-[#665f52] dark:text-[#a29a8b]">
          Unified diff
        </div>
        <div className="font-mono text-[13px] overflow-x-auto divide-y divide-[#f2efe9] dark:divide-[#1a1a1d]">
          {lines.map((line, i) => (
            <div
              key={i}
              className={`px-4 py-1 whitespace-pre ${
                line.type === 'add'
                  ? 'bg-[#2d7a43]/10 text-[#1f5d31] dark:bg-[#7fc98f]/12 dark:text-[#98dfa7]'
                  : line.type === 'del'
                  ? 'bg-[#b52a2a]/10 text-[#8f1f1f] dark:bg-[#ff7a6b]/12 dark:text-[#ff9c90]'
                  : 'text-[#4f4940] dark:text-[#b6aea1]'
              }`}
            >
              <span className="inline-block w-5 select-none opacity-70">
                {line.type === 'add' ? '+' : line.type === 'del' ? '−' : ' '}
              </span>
              {line.text || ' '}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Safe inline Markdown renderer (returns React nodes, never raw HTML injection)
function renderInline(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let idx = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) tokens.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('**') && tok.endsWith('**')) {
      tokens.push(<strong key={idx++} className="font-semibold text-[#1d1b17] dark:text-[#f3eee5]">{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith('*') && tok.endsWith('*')) {
      tokens.push(<em key={idx++} className="italic">{tok.slice(1, -1)}</em>);
    } else if (tok.startsWith('`') && tok.endsWith('`')) {
      tokens.push(
        <code key={idx++} className="rounded bg-[#efede8] dark:bg-[#1f1f24] px-1.5 py-0.5 font-mono text-[0.88em] text-[#b0401a] dark:text-[#ff9d75]">
          {tok.slice(1, -1)}
        </code>
      );
    } else if (tok.startsWith('[')) {
      const lm = tok.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
      if (lm) {
        tokens.push(
          <a key={idx++} href={lm[2]} target="_blank" rel="noopener noreferrer" className="underline decoration-[#e0592a]/50 hover:decoration-[#e0592a] text-[#b0401a] dark:text-[#ff8b5e]">
            {lm[1]}
          </a>
        );
      } else {
        tokens.push(tok);
      }
    }
    last = m.index + tok.length;
  }
  if (last < text.length) tokens.push(text.slice(last));
  return tokens;
}

const SAMPLE_MD = `# Workshop Notes

Write clean **Markdown** on the left and inspect the rendered document on the right.

## Why local tools matter

- Zero file uploads to external servers
- Instant processing with \`Web Crypto\` and \`Canvas\`
- Works offline once loaded

> Simplicity is prerequisite for reliability.

Visit [@_Nachindhaa](https://x.com/_Nachindhaa) for updates and curated tool picks.

\`\`\`js
const local = true;
console.log("Everything stays on your device:", local);
\`\`\`
`;

export function MarkdownPreviewTool() {
  const [md, setMd] = useState(SAMPLE_MD);

  const blocks = useMemo(() => {
    const raw = md.replace(/\r\n/g, '\n').split('\n');
    const nodes: React.ReactNode[] = [];
    let i = 0;
    let key = 0;

    while (i < raw.length) {
      const line = raw[i];

      if (line.trim().startsWith('```')) {
        const codeLines: string[] = [];
        i++;
        while (i < raw.length && !raw[i].trim().startsWith('```')) {
          codeLines.push(raw[i]);
          i++;
        }
        i++;
        nodes.push(
          <pre key={key++} className="rounded-md border border-[#e3e0d8] dark:border-[#242427] bg-[#f4f2ee] dark:bg-[#0d0d10] p-3.5 overflow-x-auto font-mono text-xs leading-relaxed my-3">
            <code>{codeLines.join('\n')}</code>
          </pre>
        );
        continue;
      }

      if (/^###\s+/.test(line)) {
        nodes.push(<h3 key={key++} className="text-lg font-semibold mt-5 mb-2">{renderInline(line.replace(/^###\s+/, ''))}</h3>);
        i++;
        continue;
      }
      if (/^##\s+/.test(line)) {
        nodes.push(<h2 key={key++} className="text-xl font-semibold mt-6 mb-2 border-b border-[#ece9e2] dark:border-[#222227] pb-1.5">{renderInline(line.replace(/^##\s+/, ''))}</h2>);
        i++;
        continue;
      }
      if (/^#\s+/.test(line)) {
        nodes.push(<h1 key={key++} className="font-display text-3xl font-medium mt-1 mb-3">{renderInline(line.replace(/^#\s+/, ''))}</h1>);
        i++;
        continue;
      }
      if (/^>\s+/.test(line)) {
        nodes.push(
          <blockquote key={key++} className="my-3 rounded-md bg-[#f5f3ef] dark:bg-[#16161a] px-4 py-2.5 text-sm italic text-[#4c463d] dark:text-[#c7bfb2]">
            {renderInline(line.replace(/^>\s+/, ''))}
          </blockquote>
        );
        i++;
        continue;
      }
      if (/^[-*]\s+/.test(line)) {
        const items: string[] = [];
        while (i < raw.length && /^[-*]\s+/.test(raw[i])) {
          items.push(raw[i].replace(/^[-*]\s+/, ''));
          i++;
        }
        nodes.push(
          <ul key={key++} className="list-disc pl-5 my-2.5 space-y-1 text-sm leading-relaxed">
            {items.map((it, idx) => <li key={idx}>{renderInline(it)}</li>)}
          </ul>
        );
        continue;
      }
      if (/^---+$/.test(line.trim())) {
        nodes.push(<hr key={key++} className="my-4 border-[#e3e0d8] dark:border-[#242427]" />);
        i++;
        continue;
      }
      if (line.trim() === '') {
        i++;
        continue;
      }
      nodes.push(<p key={key++} className="my-2 text-sm leading-relaxed text-[#2f2b25] dark:text-[#dbd4c8]">{renderInline(line)}</p>);
      i++;
    }
    return nodes;
  }, [md]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end gap-2">
        <CopyButton text={md} label="Copy Markdown" />
        <DownloadButton label="Download .md" onClick={() => downloadText(md, 'document.md', 'text/markdown')} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="lk-label" htmlFor="md-in">Markdown source</label>
          <textarea
            id="md-in"
            value={md}
            onChange={(e) => setMd(e.target.value)}
            rows={16}
            spellCheck={false}
            className="lk-textarea font-mono text-[13px] leading-relaxed"
          />
        </div>
        <div>
          <div className="lk-label">Live preview</div>
          <div className="lk-panel p-5 min-h-[380px] overflow-y-auto">{blocks}</div>
        </div>
      </div>
    </div>
  );
}

export function SlugGeneratorTool() {
  const [input, setInput] = useState('839 Free Private Browser Tools — ToolsKit Guide (2026)');
  const [sep, setSep] = useState<'-' | '_'>('-');
  const [stripNumbers, setStripNumbers] = useState(false);

  const slug = useMemo(() => {
    let s = input
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    if (stripNumbers) s = s.replace(/[0-9]/g, '');
    s = s
      .replace(/[^a-z0-9\s-]/g, ' ')
      .trim()
      .replace(/[\s\-_]+/g, sep);
    return s;
  }, [input, sep, stripNumbers]);

  return (
    <div className="space-y-4">
      <div>
        <label className="lk-label" htmlFor="slug-in">Title or phrase</label>
        <input
          id="slug-in"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="lk-input"
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="inline-flex rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f4f2ee] dark:bg-[#17171a] p-0.5">
          {(['-', '_'] as const).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setSep(ch)}
              className={`px-3 py-1 text-xs font-medium rounded cursor-pointer ${
                sep === ch
                  ? 'bg-white dark:bg-[#27272c] text-[#1d1b17] dark:text-[#ede7db] shadow-xs'
                  : 'text-[#665f52] dark:text-[#a29a8b]'
              }`}
            >
              {ch === '-' ? 'Hyphen (-)' : 'Underscore (_)'}
            </button>
          ))}
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-[#5e584e] dark:text-[#a8a093] cursor-pointer">
          <input
            type="checkbox"
            checked={stripNumbers}
            onChange={(e) => setStripNumbers(e.target.checked)}
            className="accent-[#e0592a]"
          />
          <span>Remove numbers</span>
        </label>
      </div>
      <div className="lk-panel p-4 flex items-center justify-between gap-3">
        <div className="font-mono text-sm text-[#b0401a] dark:text-[#ff8b5e] break-all">{slug || '—'}</div>
        <CopyButton text={slug} disabled={!slug} />
      </div>
    </div>
  );
}

const LOREM_WORDS = [
  'bench', 'tool', 'local', 'craft', 'paper', 'index', 'signal', 'frame', 'measure', 'quiet',
  'solid', 'grain', 'layer', 'shape', 'clean', 'plain', 'exact', 'draft', 'guide', 'shelf',
  'notes', 'block', 'table', 'route', 'value', 'scale', 'press', 'print', 'sheet', 'sharp',
  'slate', 'glass', 'metal', 'fiber', 'linen', 'stone', 'ridge', 'field', 'orbit', 'track',
];

export function LoremIpsumTool() {
  const [unit, setUnit] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [amount, setAmount] = useState(3);
  const [seed, setSeed] = useState(1);

  const text = useMemo(() => {
    let s = seed * 9301 + 49297;
    const next = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    const makeSentence = () => {
      const len = 8 + Math.floor(next() * 10);
      const words = Array.from({ length: len }, () => LOREM_WORDS[Math.floor(next() * LOREM_WORDS.length)]);
      words[0] = words[0][0].toUpperCase() + words[0].slice(1);
      return `${words.join(' ')}.`;
    };
    if (unit === 'words') {
      return Array.from({ length: amount }, () => LOREM_WORDS[Math.floor(next() * LOREM_WORDS.length)]).join(' ');
    }
    if (unit === 'sentences') {
      return Array.from({ length: amount }, makeSentence).join(' ');
    }
    return Array.from({ length: amount }, () =>
      Array.from({ length: 3 + Math.floor(next() * 3) }, makeSentence).join(' ')
    ).join('\n\n');
  }, [unit, amount, seed]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f4f2ee] dark:bg-[#17171a] p-0.5">
            {(['paragraphs', 'sentences', 'words'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={`px-3 py-1 text-xs font-medium rounded capitalize cursor-pointer ${
                  unit === u
                    ? 'bg-white dark:bg-[#27272c] text-[#1d1b17] dark:text-[#ede7db] shadow-xs'
                    : 'text-[#665f52] dark:text-[#a29a8b]'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#5e584e] dark:text-[#a8a093]">
            <span>Amount</span>
            <input
              type="number"
              min={1}
              max={100}
              value={amount}
              onChange={(e) => setAmount(Math.min(100, Math.max(1, Number(e.target.value) || 1)))}
              className="lk-input w-20 py-1 text-xs font-mono tabular-nums"
            />
          </label>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setSeed((x) => x + 1)} className="lk-btn-secondary py-1.5 px-3 text-xs">
            Shuffle
          </button>
          <CopyButton text={text} />
        </div>
      </div>
      <textarea readOnly value={text} rows={12} className="lk-textarea leading-relaxed bg-[#f8f7f4] dark:bg-[#0e0e10]" />
    </div>
  );
}
