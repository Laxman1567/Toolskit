import React, { useMemo, useState } from 'react';
import { CopyButton, DownloadButton, downloadText } from './shared';

function parseCsvRows(input: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const next = input[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || (ch === '\r' && next === '\n')) {
      row.push(cell);
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
      if (ch === '\r') i++;
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c !== '')) rows.push(row);
  return rows;
}

const SAMPLE_CSV = `name,category,runs_local,size_kb
Merge PDF,PDF,true,420
Image Compressor,Image,true,210
JSON Formatter,Developer,true,95
Password Generator,Security,true,45`;

export function CsvToJsonTool() {
  const [csv, setCsv] = useState(SAMPLE_CSV);
  const [delimiter, setDelimiter] = useState(',');
  const [hasHeader, setHasHeader] = useState(true);

  const { jsonStr, headers, previewRows } = useMemo(() => {
    const rows = parseCsvRows(csv.trim(), delimiter);
    if (rows.length === 0) return { jsonStr: '[]', headers: [] as string[], previewRows: [] as string[][] };
    if (hasHeader) {
      const hdr = rows[0].map((h, i) => h.trim() || `col_${i + 1}`);
      const objs = rows.slice(1).map((r) => {
        const o: Record<string, string> = {};
        hdr.forEach((h, i) => {
          o[h] = r[i] ?? '';
        });
        return o;
      });
      return { jsonStr: JSON.stringify(objs, null, 2), headers: hdr, previewRows: rows.slice(1, 15) };
    }
    return {
      jsonStr: JSON.stringify(rows, null, 2),
      headers: rows[0].map((_, i) => `Column ${i + 1}`),
      previewRows: rows.slice(0, 15),
    };
  }, [csv, delimiter, hasHeader]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f4f2ee] dark:bg-[#17171a] p-0.5">
            {[
              { label: 'Comma (,)', val: ',' },
              { label: 'Semicolon (;)', val: ';' },
              { label: 'Tab', val: '\t' },
            ].map((d) => (
              <button
                key={d.label}
                type="button"
                onClick={() => setDelimiter(d.val)}
                className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer ${
                  delimiter === d.val
                    ? 'bg-white dark:bg-[#27272c] text-[#1d1b17] dark:text-[#ede7db] shadow-xs'
                    : 'text-[#665f52] dark:text-[#a29a8b]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#5e584e] dark:text-[#a8a093] cursor-pointer">
            <input
              type="checkbox"
              checked={hasHeader}
              onChange={(e) => setHasHeader(e.target.checked)}
              className="accent-[#e0592a]"
            />
            <span>First row is header</span>
          </label>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton text={jsonStr} />
          <DownloadButton label="Download JSON" onClick={() => downloadText(jsonStr, 'data.json', 'application/json')} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="lk-label" htmlFor="csv-in">CSV input</label>
          <textarea
            id="csv-in"
            value={csv}
            onChange={(e) => setCsv(e.target.value)}
            rows={10}
            spellCheck={false}
            className="lk-textarea font-mono text-[13px]"
          />
        </div>
        <div>
          <label className="lk-label" htmlFor="csv-out">JSON output</label>
          <textarea
            id="csv-out"
            readOnly
            value={jsonStr}
            rows={10}
            spellCheck={false}
            className="lk-textarea font-mono text-[13px] bg-[#f8f7f4] dark:bg-[#0e0e10]"
          />
        </div>
      </div>

      {headers.length > 0 && previewRows.length > 0 && (
        <div className="lk-panel overflow-hidden">
          <div className="px-4 py-2 border-b border-[#e3e0d8] dark:border-[#242427] text-xs font-medium text-[#665f52] dark:text-[#a29a8b]">
            Table preview ({previewRows.length} shown)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f6f4ef] dark:bg-[#16161a] border-b border-[#e3e0d8] dark:border-[#242427]">
                <tr>
                  {headers.map((h) => (
                    <th key={h} className="py-2 px-4 font-medium text-[#665f52] dark:text-[#a29a8b] whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewRows.map((r, ri) => (
                  <tr key={ri} className="border-b border-[#f0ede6] dark:border-[#1c1c20] last:border-0">
                    {headers.map((_, ci) => (
                      <td key={ci} className="py-2 px-4 font-mono whitespace-nowrap">{r[ci] ?? ''}</td>
                    ))}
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

const SAMPLE_JSON_ARRAY = `[
  { "tool": "Merge PDF", "group": "PDF", "local": true },
  { "tool": "Image Resizer", "group": "Image", "local": true },
  { "tool": "Regex Tester", "group": "Developer", "local": true }
]`;

function escapeCsvCell(val: unknown): string {
  const s = val === null || val === undefined ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function JsonToCsvTool() {
  const [input, setInput] = useState(SAMPLE_JSON_ARRAY);

  const { csv, error, rowCount } = useMemo(() => {
    try {
      const parsed = JSON.parse(input);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return { csv: '', error: 'Provide a non-empty JSON array of objects.', rowCount: 0 };
      }
      const cols = Array.from(
        new Set(
          parsed.flatMap((row) => (row && typeof row === 'object' ? Object.keys(row) : []))
        )
      );
      if (cols.length === 0) {
        return { csv: '', error: 'Array elements must be JSON objects.', rowCount: 0 };
      }
      const lines = [
        cols.map(escapeCsvCell).join(','),
        ...parsed.map((row) =>
          cols.map((c) => escapeCsvCell((row as Record<string, unknown>)?.[c])).join(',')
        ),
      ];
      return { csv: lines.join('\n'), error: '', rowCount: parsed.length };
    } catch (err) {
      return { csv: '', error: err instanceof Error ? err.message : 'Invalid JSON', rowCount: 0 };
    }
  }, [input]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-[#665f52] dark:text-[#a29a8b] tabular-nums">
          {error ? 'Invalid input' : `${rowCount} rows ready`}
        </span>
        <div className="flex items-center gap-2">
          <CopyButton text={csv} disabled={!csv} />
          <DownloadButton label="Download CSV" disabled={!csv} onClick={() => downloadText(csv, 'export.csv', 'text/csv')} />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="lk-label" htmlFor="j2c-in">JSON array input</label>
          <textarea
            id="j2c-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={12}
            spellCheck={false}
            className="lk-textarea font-mono text-[13px]"
          />
        </div>
        <div>
          <label className="lk-label" htmlFor="j2c-out">CSV output</label>
          {error ? (
            <div className="rounded-md border border-[#b52a2a]/40 bg-[#b52a2a]/5 dark:bg-[#ff7a6b]/10 p-4 text-xs text-[#991b1b] dark:text-[#ff9c90] font-mono">
              {error}
            </div>
          ) : (
            <textarea
              id="j2c-out"
              readOnly
              value={csv}
              rows={12}
              spellCheck={false}
              className="lk-textarea font-mono text-[13px] bg-[#f8f7f4] dark:bg-[#0e0e10]"
            />
          )}
        </div>
      </div>
    </div>
  );
}
