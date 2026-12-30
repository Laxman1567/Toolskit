import React, { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { FileDropzone, MetricGrid, downloadBlob, formatBytes } from './shared';

export function MergePdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [doneMsg, setDoneMsg] = useState('');

  const addFiles = (incoming: File[]) => {
    const pdfs = incoming.filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'));
    setFiles((prev) => [...prev, ...pdfs]);
    setError('');
    setDoneMsg('');
  };

  const move = (idx: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const swap = idx + dir;
      if (swap < 0 || swap >= next.length) return prev;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next;
    });
  };

  const merge = async () => {
    if (files.length < 2) {
      setError('Select at least 2 PDF files to merge.');
      return;
    }
    setBusy(true);
    setError('');
    setDoneMsg('');
    try {
      const out = await PDFDocument.create();
      let totalPages = 0;
      for (const f of files) {
        const bytes = await f.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const copied = await out.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => out.addPage(p));
        totalPages += copied.length;
      }
      const saved = await out.save();
      downloadBlob(new Blob([new Uint8Array(saved)], { type: 'application/pdf' }), 'merged.pdf');
      setDoneMsg(`Merged ${files.length} PDFs (${totalPages} pages, ${formatBytes(saved.byteLength)}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDF files.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple
        title="Drop two or more PDF files to merge"
        subtitle="Processed in your browser via pdf-lib — zero server uploads"
        onFiles={addFiles}
      />

      {error && (
        <div className="rounded-md border border-[#b52a2a]/40 bg-[#b52a2a]/5 px-4 py-2.5 text-xs text-[#991b1b] dark:text-[#ff9c90]">
          {error}
        </div>
      )}
      {doneMsg && (
        <div className="rounded-md border border-[#2d7a43]/40 bg-[#2d7a43]/10 px-4 py-2.5 text-xs text-[#1f5d31] dark:text-[#98dfa7]">
          {doneMsg}
        </div>
      )}

      {files.length > 0 && (
        <div className="lk-panel divide-y divide-[#ece9e2] dark:divide-[#202024]">
          <div className="px-4 py-2.5 flex items-center justify-between">
            <span className="text-xs font-medium text-[#665f52] dark:text-[#a29a8b] tabular-nums">
              {files.length} PDF {files.length === 1 ? 'file' : 'files'} queued
            </span>
            <button
              type="button"
              onClick={() => setFiles([])}
              className="text-xs text-[#665f52] hover:text-[#1d1b17] dark:text-[#a29a8b] dark:hover:text-[#ede7db] cursor-pointer"
            >
              Clear all
            </button>
          </div>
          {files.map((f, i) => (
            <div key={`${f.name}-${i}`} className="px-4 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm truncate">{f.name}</div>
                <div className="text-xs text-[#665f52] dark:text-[#a29a8b] font-mono tabular-nums">{formatBytes(f.size)}</div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label="Move up"
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                  className="p-1.5 rounded hover:bg-[#f2f0eb] dark:hover:bg-[#1e1e22] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move down"
                  disabled={i === files.length - 1}
                  onClick={() => move(i, 1)}
                  className="p-1.5 rounded hover:bg-[#f2f0eb] dark:hover:bg-[#1e1e22] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Remove"
                  onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                  className="p-1.5 rounded hover:bg-[#b52a2a]/10 text-[#b52a2a] dark:text-[#ff7a6b] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-end">
        <button type="button" disabled={files.length < 2 || busy} onClick={merge} className="lk-btn-primary">
          {busy ? 'Merging…' : 'Merge & Download PDF'}
        </button>
      </div>
    </div>
  );
}

function parsePageRange(spec: string, maxPages: number): number[] {
  const pages = new Set<number>();
  spec
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
    .forEach((part) => {
      const m = part.match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) {
        const a = Math.max(1, parseInt(m[1], 10));
        const b = Math.min(maxPages, parseInt(m[2], 10));
        for (let i = Math.min(a, b); i <= Math.max(a, b); i++) pages.add(i - 1);
      } else if (/^\d+$/.test(part)) {
        const n = parseInt(part, 10);
        if (n >= 1 && n <= maxPages) pages.add(n - 1);
      }
    });
  return Array.from(pages).sort((a, b) => a - b);
}

export function SplitPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [range, setRange] = useState('1');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    try {
      const bytes = await f.arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const count = doc.getPageCount();
      setFile(f);
      setPageCount(count);
      setRange(count > 1 ? `1-${Math.min(2, count)}` : '1');
      setStatus('');
    } catch {
      setStatus('Could not read that PDF file.');
    }
  };

  const extract = async () => {
    if (!file) return;
    setBusy(true);
    setStatus('');
    try {
      const indices = parsePageRange(range, pageCount);
      if (indices.length === 0) {
        setStatus(`Enter valid pages between 1 and ${pageCount}.`);
        setBusy(false);
        return;
      }
      const bytes = await file.arrayBuffer();
      const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, indices);
      copied.forEach((p) => out.addPage(p));
      const saved = await out.save();
      downloadBlob(new Blob([new Uint8Array(saved)], { type: 'application/pdf' }), `extracted-${file.name}`);
      setStatus(`Extracted ${copied.length} page(s) locally (${formatBytes(saved.byteLength)}).`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Split failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDropzone
        accept="application/pdf,.pdf"
        title={file ? `${file.name} — ${pageCount} pages` : 'Drop a PDF file to extract pages'}
        subtitle="Example ranges: 1-3, 5, 8-10"
        onFiles={handleFile}
      />
      {file && (
        <div className="lk-panel p-4 flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="lk-label" htmlFor="pdf-range">Page range (1–{pageCount})</label>
            <input
              id="pdf-range"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="lk-input font-mono"
              placeholder="1-3, 5"
            />
          </div>
          <button type="button" disabled={busy} onClick={extract} className="lk-btn-primary">
            {busy ? 'Extracting…' : 'Extract & Download'}
          </button>
        </div>
      )}
      {status && <p className="text-xs text-[#5e584e] dark:text-[#a8a093]">{status}</p>}
    </div>
  );
}

export function RotatePdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      setFile(f);
      setPageCount(doc.getPageCount());
      setStatus('');
    } catch {
      setStatus('Could not load that PDF file.');
    }
  };

  const rotate = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      doc.getPages().forEach((page) => {
        const cur = page.getRotation().angle;
        page.setRotation(degrees((cur + angle) % 360));
      });
      const saved = await doc.save();
      downloadBlob(new Blob([new Uint8Array(saved)], { type: 'application/pdf' }), `rotated-${angle}-${file.name}`);
      setStatus(`Rotated all ${pageCount} pages by ${angle}°.`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Rotation failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDropzone
        accept="application/pdf,.pdf"
        title={file ? `${file.name} — ${pageCount} pages` : 'Drop a PDF to rotate all pages'}
        subtitle="Lossless page rotation in browser"
        onFiles={handleFile}
      />
      {file && (
        <div className="lk-panel p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f4f2ee] dark:bg-[#17171a] p-0.5">
            {([90, 180, 270] as const).map((deg) => (
              <button
                key={deg}
                type="button"
                onClick={() => setAngle(deg)}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded cursor-pointer ${
                  angle === deg
                    ? 'bg-white dark:bg-[#27272c] text-[#1d1b17] dark:text-[#ede7db] shadow-xs'
                    : 'text-[#665f52] dark:text-[#a29a8b]'
                }`}
              >
                +{deg}°
              </button>
            ))}
          </div>
          <button type="button" disabled={busy} onClick={rotate} className="lk-btn-primary">
            {busy ? 'Rotating…' : 'Rotate & Download'}
          </button>
        </div>
      )}
      {status && <p className="text-xs text-[#5e584e] dark:text-[#a8a093]">{status}</p>}
    </div>
  );
}

export function PdfMetadataTool() {
  const [info, setInfo] = useState<{
    name: string;
    size: number;
    pages: number;
    fields: [string, string][];
  } | null>(null);
  const [error, setError] = useState('');

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError('');
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      const firstPage = doc.getPageCount() > 0 ? doc.getPage(0).getSize() : null;
      const fields: [string, string][] = [
        ['Title', doc.getTitle() || '—'],
        ['Author', doc.getAuthor() || '—'],
        ['Subject', doc.getSubject() || '—'],
        ['Creator', doc.getCreator() || '—'],
        ['Producer', doc.getProducer() || '—'],
        ['Created', doc.getCreationDate()?.toISOString() || '—'],
        ['Modified', doc.getModificationDate()?.toISOString() || '—'],
        ['Page 1 size', firstPage ? `${Math.round(firstPage.width)} × ${Math.round(firstPage.height)} pt` : '—'],
      ];
      setInfo({ name: f.name, size: f.size, pages: doc.getPageCount(), fields });
    } catch {
      setError('Could not inspect PDF metadata.');
      setInfo(null);
    }
  };

  return (
    <div className="space-y-4">
      <FileDropzone
        accept="application/pdf,.pdf"
        title={info ? info.name : 'Drop a PDF to inspect metadata'}
        subtitle="Reads page count, dimensions, author, producer, and dates locally"
        onFiles={handleFile}
      />
      {error && <p className="text-xs text-[#b52a2a] dark:text-[#ff7a6b]">{error}</p>}
      {info && (
        <>
          <MetricGrid
            items={[
              { label: 'Pages', value: info.pages, accent: true },
              { label: 'File size', value: formatBytes(info.size) },
              { label: 'Format', value: 'PDF' },
              { label: 'Fields read', value: info.fields.length },
            ]}
          />
          <div className="lk-panel divide-y divide-[#ece9e2] dark:divide-[#202024]">
            {info.fields.map(([k, v]) => (
              <div key={k} className="px-4 py-2.5 flex justify-between gap-4 text-xs">
                <span className="text-[#665f52] dark:text-[#a29a8b]">{k}</span>
                <span className="font-mono text-right break-all">{v}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
