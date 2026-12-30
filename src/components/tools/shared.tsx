import React, { useState, useRef } from 'react';
import { Check, Copy, Download, Upload } from 'lucide-react';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(text: string, filename: string, mime = 'text/plain;charset=utf-8') {
  downloadBlob(new Blob([text], { type: mime }), filename);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  }
}

export function CopyButton({
  text,
  label = 'Copy',
  className = '',
  disabled = false,
}: {
  text: string;
  label?: string;
  className?: string;
  disabled?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text || disabled) return;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled || !text}
      className={`lk-btn-secondary py-1.5 px-3 text-xs ${className}`}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-[#2d7a43] dark:text-[#7fc98f]" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}

export function DownloadButton({
  onClick,
  label = 'Download',
  disabled = false,
  primary = false,
}: {
  onClick: () => void;
  label?: string;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={primary ? 'lk-btn-primary py-1.5 px-3.5 text-xs' : 'lk-btn-secondary py-1.5 px-3 text-xs'}
    >
      <Download className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
}

export function FileDropzone({
  accept,
  multiple = false,
  title,
  subtitle,
  onFiles,
}: {
  accept?: string;
  multiple?: boolean;
  title: string;
  subtitle: string;
  onFiles: (files: File[]) => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleList = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    onFiles(Array.from(list));
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleList(e.dataTransfer.files);
      }}
      className={`flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-10 text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e0592a]/50 ${
        dragOver
          ? 'border-[#e0592a] bg-[#e0592a]/5'
          : 'border-[#cfccc2] dark:border-[#343439] bg-[#f8f7f4] dark:bg-[#141417] hover:border-[#b5b0a4] dark:hover:border-[#494952]'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handleList(e.target.files);
          e.target.value = '';
        }}
      />
      <Upload className="h-5 w-5 text-[#665f52] dark:text-[#a29a8b] mb-2.5" />
      <p className="text-sm font-medium text-[#1d1b17] dark:text-[#ede7db]">{title}</p>
      <p className="text-xs text-[#665f52] dark:text-[#a29a8b] mt-1">{subtitle}</p>
    </div>
  );
}

export function MetricGrid({
  items,
}: {
  items: { label: string; value: string | number; accent?: boolean }[];
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#e3e0d8] dark:divide-[#242427] rounded-lg border border-[#e3e0d8] dark:border-[#242427] bg-[#f9f8f5] dark:bg-[#131316]">
      {items.map((item) => (
        <div key={item.label} className="px-4 py-3">
          <div className="text-xs text-[#665f52] dark:text-[#a29a8b]">{item.label}</div>
          <div
            className={`mt-0.5 text-lg font-semibold font-mono tabular-nums ${
              item.accent ? 'text-[#b0401a] dark:text-[#ff8b5e]' : 'text-[#1d1b17] dark:text-[#ede7db]'
            }`}
          >
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
}
