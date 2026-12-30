import React, { useEffect, useState } from 'react';
import { DownloadButton, FileDropzone, MetricGrid, downloadBlob, formatBytes } from './shared';

interface LoadedImage {
  file: File;
  img: HTMLImageElement;
  url: string;
  width: number;
  height: number;
}

function useLocalImage() {
  const [loaded, setLoaded] = useState<LoadedImage | null>(null);

  useEffect(() => {
    return () => {
      if (loaded?.url) URL.revokeObjectURL(loaded.url);
    };
  }, [loaded?.url]);

  const loadFile = (files: File[]) => {
    const file = files[0];
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setLoaded({ file, img, url, width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = url;
  };

  return { loaded, loadFile };
}

export function ImageCompressorTool() {
  const { loaded, loadFile } = useLocalImage();
  const [format, setFormat] = useState<'image/webp' | 'image/jpeg'>('image/webp');
  const [quality, setQuality] = useState(0.76);
  const [outUrl, setOutUrl] = useState('');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (!loaded) return;
    const canvas = document.createElement('canvas');
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(loaded.img, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setOutBlob(blob);
        setOutUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      },
      format,
      quality
    );
  }, [loaded, format, quality]);

  const savedPct =
    loaded && outBlob
      ? Math.round(((loaded.file.size - outBlob.size) / loaded.file.size) * 100)
      : 0;
  const ext = format === 'image/webp' ? 'webp' : 'jpg';

  return (
    <div className="space-y-4">
      <FileDropzone
        accept="image/*"
        title={loaded ? `${loaded.file.name} (${loaded.width}×${loaded.height})` : 'Drop a JPG, PNG, or WebP image to compress'}
        subtitle="Compressed locally on HTML5 Canvas — zero uploads"
        onFiles={loadFile}
      />

      {loaded && (
        <>
          <div className="lk-panel p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f4f2ee] dark:bg-[#17171a] p-0.5">
                {[
                  { label: 'WebP', val: 'image/webp' as const },
                  { label: 'JPEG', val: 'image/jpeg' as const },
                ].map((f) => (
                  <button
                    key={f.val}
                    type="button"
                    onClick={() => setFormat(f.val)}
                    className={`px-3 py-1 text-xs font-medium rounded cursor-pointer ${
                      format === f.val
                        ? 'bg-white dark:bg-[#27272c] text-[#1d1b17] dark:text-[#ede7db] shadow-xs'
                        : 'text-[#665f52] dark:text-[#a29a8b]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-3 text-xs">
                <span className="text-[#5e584e] dark:text-[#a8a093]">Quality</span>
                <input
                  type="range"
                  min={0.1}
                  max={0.98}
                  step={0.02}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-36 accent-[#e0592a]"
                />
                <span className="font-mono tabular-nums w-9">{Math.round(quality * 100)}%</span>
              </label>
            </div>
            <DownloadButton
              primary
              disabled={!outBlob}
              label={`Download .${ext}`}
              onClick={() => outBlob && downloadBlob(outBlob, `compressed.${ext}`)}
            />
          </div>

          <MetricGrid
            items={[
              { label: 'Original size', value: formatBytes(loaded.file.size) },
              { label: 'Compressed size', value: outBlob ? formatBytes(outBlob.size) : '—', accent: true },
              { label: 'Size change', value: `${savedPct > 0 ? '−' : '+'}${Math.abs(savedPct)}%` },
              { label: 'Dimensions', value: `${loaded.width}×${loaded.height}` },
            ]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="lk-panel p-3">
              <div className="text-xs text-[#665f52] dark:text-[#a29a8b] mb-2">Original</div>
              <img src={loaded.url} alt="Original preview" className="max-h-72 w-full object-contain rounded bg-[#f4f2ee] dark:bg-[#0d0d10]" />
            </div>
            <div className="lk-panel p-3">
              <div className="text-xs text-[#665f52] dark:text-[#a29a8b] mb-2">Compressed output</div>
              {outUrl && (
                <img src={outUrl} alt="Compressed preview" className="max-h-72 w-full object-contain rounded bg-[#f4f2ee] dark:bg-[#0d0d10]" />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function ImageResizerTool() {
  const { loaded, loadFile } = useLocalImage();
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [lock, setLock] = useState(true);

  useEffect(() => {
    if (loaded) {
      setWidth(loaded.width);
      setHeight(loaded.height);
    }
  }, [loaded]);

  const handleWidth = (w: number) => {
    setWidth(w);
    if (lock && loaded && w > 0) {
      setHeight(Math.max(1, Math.round((w / loaded.width) * loaded.height)));
    }
  };

  const handleHeight = (h: number) => {
    setHeight(h);
    if (lock && loaded && h > 0) {
      setWidth(Math.max(1, Math.round((h / loaded.height) * loaded.width)));
    }
  };

  const downloadResized = () => {
    if (!loaded || width <= 0 || height <= 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(loaded.img, 0, 0, width, height);
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `resized-${width}x${height}.png`);
    }, 'image/png');
  };

  return (
    <div className="space-y-4">
      <FileDropzone
        accept="image/*"
        title={loaded ? `${loaded.file.name} (${loaded.width}×${loaded.height})` : 'Drop an image to resize dimensions'}
        subtitle="Resize with optional aspect-ratio lock and download as PNG"
        onFiles={loadFile}
      />
      {loaded && (
        <div className="lk-panel p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="lk-label" htmlFor="rz-w">Width (px)</label>
              <input
                id="rz-w"
                type="number"
                min={1}
                max={8000}
                value={width}
                onChange={(e) => handleWidth(Number(e.target.value) || 1)}
                className="lk-input font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="lk-label" htmlFor="rz-h">Height (px)</label>
              <input
                id="rz-h"
                type="number"
                min={1}
                max={8000}
                value={height}
                onChange={(e) => handleHeight(Number(e.target.value) || 1)}
                className="lk-input font-mono tabular-nums"
              />
            </div>
            <button type="button" onClick={downloadResized} className="lk-btn-primary">
              Download resized PNG
            </button>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#5e584e] dark:text-[#a8a093] cursor-pointer">
            <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} className="accent-[#e0592a]" />
            <span>Lock aspect ratio ({(loaded.width / loaded.height).toFixed(2)}:1)</span>
          </label>
          <div className="flex justify-center rounded bg-[#f4f2ee] dark:bg-[#0d0d10] p-4">
            <img src={loaded.url} alt="Resize preview" className="max-h-72 object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}

export function ImageConverterTool() {
  const { loaded, loadFile } = useLocalImage();
  const [target, setTarget] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [sizeText, setSizeText] = useState('');

  const convert = () => {
    if (!loaded) return;
    const canvas = document.createElement('canvas');
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (target === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(loaded.img, 0, 0);
    const ext = target === 'image/png' ? 'png' : target === 'image/webp' ? 'webp' : 'jpg';
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setSizeText(`Converted to ${ext.toUpperCase()} (${formatBytes(blob.size)}).`);
        downloadBlob(blob, `converted.${ext}`);
      },
      target,
      0.92
    );
  };

  return (
    <div className="space-y-4">
      <FileDropzone
        accept="image/*"
        title={loaded ? `${loaded.file.name} (${formatBytes(loaded.file.size)})` : 'Drop an image to convert format'}
        subtitle="Convert locally between PNG, JPEG, and WebP"
        onFiles={(files) => {
          setSizeText('');
          loadFile(files);
        }}
      />
      {loaded && (
        <div className="lk-panel p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-md border border-[#dedbd3] dark:border-[#2a2a2d] bg-[#f4f2ee] dark:bg-[#17171a] p-0.5">
            {[
              { label: 'PNG', val: 'image/png' as const },
              { label: 'JPEG', val: 'image/jpeg' as const },
              { label: 'WebP', val: 'image/webp' as const },
            ].map((f) => (
              <button
                key={f.val}
                type="button"
                onClick={() => setTarget(f.val)}
                className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                  target === f.val
                    ? 'bg-white dark:bg-[#27272c] text-[#1d1b17] dark:text-[#ede7db] shadow-xs'
                    : 'text-[#665f52] dark:text-[#a29a8b]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={convert} className="lk-btn-primary">
            Convert &amp; Download
          </button>
        </div>
      )}
      {sizeText && <p className="text-xs text-[#2d7a43] dark:text-[#7fc98f]">{sizeText}</p>}
    </div>
  );
}
