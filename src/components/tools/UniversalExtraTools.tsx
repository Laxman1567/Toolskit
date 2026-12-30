import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RefreshCw, RotateCcw, Volume2 } from 'lucide-react';
import { CopyButton, DownloadButton, FileDropzone, MetricGrid, downloadBlob, downloadText, formatBytes } from './shared';

/* ---------- 1. Image Studio (comprehensive image attributes: filters, transform, border, radius, background, aspect, watermark, export) ---------- */
export function ImageStudioWorkbench({ toolId, toolName }: { toolId: string; toolName: string }) {
  const lower = `${toolId} ${toolName}`.toLowerCase();
  const [srcUrl, setSrcUrl] = useState('');
  const [fileMeta, setFileMeta] = useState<{ name: string; size: number; w: number; h: number } | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(lower.includes('grayscale') || lower.includes('black-and-white') ? 0 : 100);
  const [hueRotate, setHueRotate] = useState(0);
  const [blur, setBlur] = useState(lower.includes('blur') ? 4 : 0);
  const [sepia, setSepia] = useState(lower.includes('sepia') || lower.includes('vintage') ? 85 : 0);
  const [invert, setInvert] = useState(lower.includes('invert') ? 100 : 0);
  const [opacity, setOpacity] = useState(100);

  const [rotate, setRotate] = useState(lower.includes('rotate') ? 90 : 0);
  const [flipH, setFlipH] = useState(lower.includes('flip') || lower.includes('mirror'));
  const [flipV, setFlipV] = useState(false);

  const [aspect, setAspect] = useState<'free' | '1:1' | '4:3' | '16:9' | '9:16'>('free');
  const [radius, setRadius] = useState(lower.includes('round') ? 32 : 0);
  const [borderWidth, setBorderWidth] = useState(lower.includes('border') || lower.includes('frame') ? 12 : 0);
  const [borderColor, setBorderColor] = useState('#34f587');
  const [bgFill, setBgFill] = useState('#ffffff');
  const [useBgFill, setUseBgFill] = useState(false);

  const [watermark, setWatermark] = useState(lower.includes('watermark') ? 'ToolsKit' : '');
  const [wmPos, setWmPos] = useState<'br' | 'bl' | 'tr' | 'tl' | 'center'>('br');
  const [wmOpacity, setWmOpacity] = useState(75);
  const [outFormat, setOutFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>(
    lower.includes('webp') ? 'image/webp' : lower.includes('jpg') || lower.includes('jpeg') ? 'image/jpeg' : 'image/png'
  );
  const [quality, setQuality] = useState(0.9);
  const [status, setStatus] = useState('');

  useEffect(() => {
    return () => {
      if (srcUrl) URL.revokeObjectURL(srcUrl);
    };
  }, [srcUrl]);

  const handleFile = (files: File[]) => {
    const f = files[0];
    if (!f || !f.type.startsWith('image/')) return;
    if (srcUrl) URL.revokeObjectURL(srcUrl);
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setFileMeta({ name: f.name, size: f.size, w: img.naturalWidth, h: img.naturalHeight });
      setStatus('');
    };
    img.src = url;
    setSrcUrl(url);
  };

  const resetControls = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setHueRotate(0);
    setBlur(0);
    setSepia(0);
    setInvert(0);
    setOpacity(100);
    setRotate(0);
    setFlipH(false);
    setFlipV(false);
    setAspect('free');
    setRadius(0);
    setBorderWidth(0);
    setUseBgFill(false);
    setWatermark('');
  };

  const exportImage = () => {
    const img = imgRef.current;
    if (!img || !fileMeta) return;
    const swap = rotate % 180 !== 0;
    const baseW = swap ? fileMeta.h : fileMeta.w;
    const baseH = swap ? fileMeta.w : fileMeta.h;

    let cropW = baseW;
    let cropH = baseH;
    if (aspect !== 'free') {
      const [aw, ah] = aspect.split(':').map(Number);
      const target = aw / ah;
      const cur = baseW / baseH;
      if (cur > target) {
        cropW = Math.round(baseH * target);
      } else {
        cropH = Math.round(baseW / target);
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = cropW + borderWidth * 2;
    canvas.height = cropH + borderWidth * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const r = Math.min(radius, cropW / 2, cropH / 2);
    if (outFormat === 'image/jpeg' || useBgFill) {
      ctx.fillStyle = bgFill;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (borderWidth > 0) {
      ctx.fillStyle = borderColor;
      ctx.beginPath();
      ctx.roundRect(0, 0, canvas.width, canvas.height, Math.min(r + borderWidth, canvas.width / 2, canvas.height / 2));
      ctx.fill();
    }

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(borderWidth, borderWidth, cropW, cropH, r);
    ctx.clip();

    if (useBgFill || outFormat === 'image/jpeg') {
      ctx.fillStyle = bgFill;
      ctx.fillRect(borderWidth, borderWidth, cropW, cropH);
    }

    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) hue-rotate(${hueRotate}deg) blur(${blur}px) sepia(${sepia}%) invert(${invert}%) opacity(${opacity}%)`;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotate * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(img, -fileMeta.w / 2, -fileMeta.h / 2);
    ctx.restore();

    if (watermark.trim()) {
      ctx.save();
      const fontSize = Math.max(20, Math.round(Math.min(cropW, cropH) * 0.06));
      ctx.font = `700 ${fontSize}px sans-serif`;
      ctx.globalAlpha = wmOpacity / 100;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(0,0,0,0.55)';
      ctx.lineWidth = 2;
      const pad = borderWidth + 24;
      let tx = canvas.width - pad;
      let ty = canvas.height - pad;
      ctx.textAlign = 'right';
      if (wmPos === 'bl') { tx = pad; ctx.textAlign = 'left'; }
      if (wmPos === 'tr') { ty = pad + fontSize; }
      if (wmPos === 'tl') { tx = pad; ty = pad + fontSize; ctx.textAlign = 'left'; }
      if (wmPos === 'center') { tx = canvas.width / 2; ty = canvas.height / 2; ctx.textAlign = 'center'; }
      ctx.strokeText(watermark.trim(), tx, ty);
      ctx.fillText(watermark.trim(), tx, ty);
      ctx.restore();
    }

    const ext = outFormat === 'image/webp' ? 'webp' : outFormat === 'image/jpeg' ? 'jpg' : 'png';
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        downloadBlob(blob, `${toolId}.${ext}`);
        setStatus(`Exported ${ext.toUpperCase()} (${canvas.width}×${canvas.height} · ${formatBytes(blob.size)}) locally.`);
      },
      outFormat,
      quality
    );
  };

  const cssFilter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) hue-rotate(${hueRotate}deg) blur(${blur}px) sepia(${sepia}%) invert(${invert}%) opacity(${opacity}%)`;
  const wmClass =
    wmPos === 'tl'
      ? 'top-5 left-5'
      : wmPos === 'tr'
      ? 'top-5 right-5'
      : wmPos === 'bl'
      ? 'bottom-5 left-5'
      : wmPos === 'center'
      ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
      : 'bottom-5 right-5';

  return (
    <div className="space-y-4">
      <FileDropzone
        accept="image/*"
        title={fileMeta ? `${fileMeta.name} (${fileMeta.w}×${fileMeta.h} · ${formatBytes(fileMeta.size)})` : `Drop an image to run ${toolName}`}
        subtitle="Full image attributes: filters, hue, opacity, crop ratio, border, rounded corners, background & watermark"
        onFiles={handleFile}
      />

      {srcUrl && (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4 items-start">
          <div className="lk-panel p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525866] dark:text-[#9aa3b2]">
              <span className="font-mono tabular-nums">
                {fileMeta ? `${fileMeta.w}×${fileMeta.h} px · ${aspect}` : 'Live preview'}
              </span>
              <div className="flex items-center gap-2">
                {(['free', '1:1', '4:3', '16:9', '9:16'] as const).map((ar) => (
                  <button
                    key={ar}
                    type="button"
                    onClick={() => setAspect(ar)}
                    className={`px-2 py-1 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                      aspect === ar
                        ? 'bg-[var(--tk-accent)] text-[#0b0e11] font-semibold'
                        : 'hover:bg-[#edf1ee] dark:hover:bg-[#232631]'
                    }`}
                  >
                    {ar}
                  </button>
                ))}
                <button type="button" onClick={resetControls} className="ml-2 font-medium hover:text-[#111318] dark:hover:text-white cursor-pointer">
                  Reset all
                </button>
              </div>
            </div>

            <div className="relative flex items-center justify-center rounded-lg bg-[#eef1ef] dark:bg-[#0f1116] p-6 overflow-hidden min-h-[360px]">
              <div
                className="relative overflow-hidden transition-all"
                style={{
                  borderRadius: `${Math.min(radius, 120)}px`,
                  border: borderWidth > 0 ? `${Math.min(borderWidth, 32)}px solid ${borderColor}` : 'none',
                  backgroundColor: useBgFill ? bgFill : 'transparent',
                }}
              >
                <img
                  src={srcUrl}
                  alt="Editing preview"
                  className="max-h-[440px] max-w-full object-contain block transition-transform"
                  style={{
                    filter: cssFilter,
                    transform: `rotate(${rotate}deg) scale(${flipH ? -1 : 1}, ${flipV ? -1 : 1})`,
                  }}
                />
                {watermark.trim() && (
                  <div
                    className={`absolute ${wmClass} text-white font-bold text-lg drop-shadow pointer-events-none whitespace-nowrap`}
                    style={{ opacity: wmOpacity / 100 }}
                  >
                    {watermark}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lk-panel p-4 space-y-4 text-xs max-h-[680px] overflow-y-auto">
            <div className="space-y-2.5">
              <div className="font-semibold text-[#111318] dark:text-white">Color &amp; filter attributes</div>
              {[
                { label: 'Brightness', val: brightness, set: setBrightness, min: 20, max: 200, unit: '%' },
                { label: 'Contrast', val: contrast, set: setContrast, min: 20, max: 200, unit: '%' },
                { label: 'Saturation', val: saturation, set: setSaturation, min: 0, max: 220, unit: '%' },
                { label: 'Hue rotate', val: hueRotate, set: setHueRotate, min: 0, max: 360, unit: '°' },
                { label: 'Blur', val: blur, set: setBlur, min: 0, max: 20, unit: 'px' },
                { label: 'Sepia', val: sepia, set: setSepia, min: 0, max: 100, unit: '%' },
                { label: 'Invert', val: invert, set: setInvert, min: 0, max: 100, unit: '%' },
                { label: 'Opacity', val: opacity, set: setOpacity, min: 10, max: 100, unit: '%' },
              ].map((ctrl) => (
                <div key={ctrl.label}>
                  <div className="flex justify-between mb-1">
                    <span className="text-[#525866] dark:text-[#9aa3b2]">{ctrl.label}</span>
                    <span className="font-mono tabular-nums">{ctrl.val}{ctrl.unit}</span>
                  </div>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    value={ctrl.val}
                    onChange={(e) => ctrl.set(Number(e.target.value))}
                    className="w-full accent-[var(--tk-accent)]"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[#e5e9e6] dark:border-[#242832]">
              <div className="font-semibold text-[#111318] dark:text-white">Transform &amp; frame</div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setRotate((r) => (r + 90) % 360)} className="lk-btn-secondary py-1.5 px-2.5 text-xs">
                  Rotate {rotate}°
                </button>
                <button type="button" onClick={() => setFlipH((f) => !f)} className={flipH ? 'lk-btn-primary py-1.5 px-2.5 text-xs' : 'lk-btn-secondary py-1.5 px-2.5 text-xs'}>
                  Flip H
                </button>
                <button type="button" onClick={() => setFlipV((f) => !f)} className={flipV ? 'lk-btn-primary py-1.5 px-2.5 text-xs' : 'lk-btn-secondary py-1.5 px-2.5 text-xs'}>
                  Flip V
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-[#525866] dark:text-[#9aa3b2]">Radius</span>
                    <span className="font-mono tabular-nums">{radius}px</span>
                  </div>
                  <input type="range" min={0} max={120} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-[var(--tk-accent)]" />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-[#525866] dark:text-[#9aa3b2]">Border</span>
                    <span className="font-mono tabular-nums">{borderWidth}px</span>
                  </div>
                  <input type="range" min={0} max={48} value={borderWidth} onChange={(e) => setBorderWidth(Number(e.target.value))} className="w-full accent-[var(--tk-accent)]" />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="color" value={borderColor} onChange={(e) => setBorderColor(e.target.value)} className="h-6 w-8 rounded cursor-pointer" />
                  <span>Border color</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={useBgFill} onChange={(e) => setUseBgFill(e.target.checked)} className="accent-[var(--tk-accent)]" />
                  <input type="color" value={bgFill} onChange={(e) => setBgFill(e.target.value)} className="h-6 w-8 rounded cursor-pointer" />
                  <span>BG fill</span>
                </label>
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[#e5e9e6] dark:border-[#242832]">
              <div className="font-semibold text-[#111318] dark:text-white">Watermark &amp; export</div>
              <input value={watermark} onChange={(e) => setWatermark(e.target.value)} className="lk-input py-1.5 text-xs" placeholder="Watermark text (optional)…" />
              <div className="grid grid-cols-2 gap-2">
                <select value={wmPos} onChange={(e) => setWmPos(e.target.value as 'br' | 'bl' | 'tr' | 'tl' | 'center')} className="lk-input py-1.5 text-xs">
                  <option value="br">Bottom right</option>
                  <option value="bl">Bottom left</option>
                  <option value="tr">Top right</option>
                  <option value="tl">Top left</option>
                  <option value="center">Center</option>
                </select>
                <div className="flex items-center gap-2">
                  <input type="range" min={15} max={100} value={wmOpacity} onChange={(e) => setWmOpacity(Number(e.target.value))} className="w-full accent-[var(--tk-accent)]" />
                  <span className="font-mono tabular-nums w-8">{wmOpacity}%</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={outFormat} onChange={(e) => setOutFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')} className="lk-input py-1.5 text-xs">
                  <option value="image/png">PNG</option>
                  <option value="image/jpeg">JPEG</option>
                  <option value="image/webp">WebP</option>
                </select>
                <input type="number" min={0.1} max={1} step={0.05} value={quality} onChange={(e) => setQuality(Number(e.target.value) || 0.9)} className="lk-input py-1.5 text-xs font-mono tabular-nums" />
              </div>
            </div>

            <button type="button" onClick={exportImage} className="lk-btn-primary w-full">
              Export Image
            </button>
            {status && <p className="text-[11px] text-[#0f8a48] dark:text-[#34f587]">{status}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- 2. Media Studio (Audio/Video player + Web Audio tone generator) ---------- */
export function MediaWorkbench({ toolName }: { toolName: string }) {
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaMeta, setMediaMeta] = useState<{ name: string; size: number; type: string; duration: string } | null>(null);
  const [speed, setSpeed] = useState(1);
  const mediaElRef = useRef<HTMLMediaElement | null>(null);

  const [freq, setFreq] = useState(440);
  const [playingTone, setPlayingTone] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  useEffect(() => {
    return () => {
      if (mediaUrl) URL.revokeObjectURL(mediaUrl);
      oscRef.current?.stop();
      audioCtxRef.current?.close();
    };
  }, [mediaUrl]);

  const handleFile = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    const url = URL.createObjectURL(f);
    setMediaUrl(url);
    setMediaMeta({ name: f.name, size: f.size, type: f.type || 'media', duration: '—' });
  };

  const toggleTone = () => {
    if (playingTone) {
      oscRef.current?.stop();
      oscRef.current = null;
      setPlayingTone(false);
      return;
    }
    const ctx = audioCtxRef.current || new AudioContext();
    audioCtxRef.current = ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.value = 0.15;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    oscRef.current = osc;
    setPlayingTone(true);
  };

  useEffect(() => {
    if (oscRef.current) oscRef.current.frequency.value = freq;
  }, [freq]);

  const isVideo = mediaMeta?.type.startsWith('video/');

  return (
    <div className="space-y-4">
      <FileDropzone
        accept="audio/*,video/*"
        title={mediaMeta ? `${mediaMeta.name} (${formatBytes(mediaMeta.size)})` : `Drop an audio or video file for ${toolName}`}
        subtitle="Inspect metadata, adjust playback speed, or preview media locally"
        onFiles={handleFile}
      />

      {mediaUrl && mediaMeta && (
        <div className="lk-panel p-4 space-y-4">
          {isVideo ? (
            <video
              ref={(el) => {
                mediaElRef.current = el;
                if (el) el.playbackRate = speed;
              }}
              src={mediaUrl}
              controls
              onLoadedMetadata={(e) => {
                const d = e.currentTarget.duration;
                setMediaMeta((prev) => prev ? { ...prev, duration: `${Math.floor(d / 60)}m ${Math.round(d % 60)}s` } : prev);
              }}
              className="w-full max-h-[420px] rounded-lg bg-black"
            />
          ) : (
            <audio
              ref={(el) => {
                mediaElRef.current = el;
                if (el) el.playbackRate = speed;
              }}
              src={mediaUrl}
              controls
              onLoadedMetadata={(e) => {
                const d = e.currentTarget.duration;
                setMediaMeta((prev) => prev ? { ...prev, duration: `${Math.floor(d / 60)}m ${Math.round(d % 60)}s` } : prev);
              }}
              className="w-full"
            />
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#525866] dark:text-[#9aa3b2] font-mono">
              {mediaMeta.type} · {formatBytes(mediaMeta.size)} · {mediaMeta.duration}
            </span>
            <div className="flex items-center gap-1.5">
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSpeed(s);
                    if (mediaElRef.current) mediaElRef.current.playbackRate = s;
                  }}
                  className={speed === s ? 'lk-btn-primary py-1 px-2 text-xs' : 'lk-btn-secondary py-1 px-2 text-xs'}
                >
                  {s}×
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="lk-panel p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Volume2 className="h-4 w-4 text-[#ff6fae]" />
          <div>
            <div className="text-xs font-semibold">Web Audio Tone Tester</div>
            <div className="text-[11px] text-[#525866] dark:text-[#9aa3b2] font-mono tabular-nums">{freq} Hz sine wave</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <input type="range" min={110} max={1760} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="w-40 accent-[var(--tk-accent)]" />
          <button type="button" onClick={toggleTone} className="lk-btn-primary py-1.5 px-3 text-xs">
            {playingTone ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playingTone ? 'Stop' : 'Play'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. Business / Finance / Margin & Invoice Workbench ---------- */
export function BusinessCalcWorkbench({ toolId, toolName }: { toolId: string; toolName: string }) {
  const isInvoice = /invoice|receipt|quote|bill-gen|proposal/.test(`${toolId} ${toolName}`.toLowerCase());
  const [fromName, setFromName] = useState('ToolsKit Studio');
  const [toName, setToName] = useState('Acme Corp');
  const [items, setItems] = useState([
    { desc: 'Design & engineering services', qty: 1, rate: 1200 },
    { desc: 'Hosting & deployment setup', qty: 2, rate: 150 },
  ]);
  const [taxRate, setTaxRate] = useState(10);

  const [cost, setCost] = useState(60);
  const [price, setPrice] = useState(100);
  const [discount, setDiscount] = useState(0);

  if (isInvoice) {
    const subtotal = items.reduce((sum, it) => sum + it.qty * it.rate, 0);
    const tax = subtotal * (taxRate / 100);
    const total = subtotal + tax;
    const textExport = `INVOICE\nFrom: ${fromName}\nBill To: ${toName}\n\n${items
      .map((i) => `- ${i.desc}: ${i.qty} x $${i.rate.toFixed(2)} = $${(i.qty * i.rate).toFixed(2)}`)
      .join('\n')}\n\nSubtotal: $${subtotal.toFixed(2)}\nTax (${taxRate}%): $${tax.toFixed(2)}\nTotal: $${total.toFixed(2)}`;

    return (
      <div className="space-y-4">
        <div className="lk-panel p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="lk-label">From</label>
            <input value={fromName} onChange={(e) => setFromName(e.target.value)} className="lk-input" />
          </div>
          <div>
            <label className="lk-label">Bill to</label>
            <input value={toName} onChange={(e) => setToName(e.target.value)} className="lk-input" />
          </div>
          <div>
            <label className="lk-label">Tax (%)</label>
            <input type="number" value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value) || 0)} className="lk-input font-mono tabular-nums" />
          </div>
        </div>
        <div className="lk-panel p-4 space-y-2.5">
          {items.map((it, i) => (
            <div key={i} className="grid grid-cols-[1fr_76px_110px_auto] gap-2 items-center">
              <input
                value={it.desc}
                onChange={(e) => setItems((prev) => prev.map((r, idx) => idx === i ? { ...r, desc: e.target.value } : r))}
                className="lk-input text-xs"
              />
              <input
                type="number"
                value={it.qty}
                onChange={(e) => setItems((prev) => prev.map((r, idx) => idx === i ? { ...r, qty: Number(e.target.value) || 0 } : r))}
                className="lk-input text-xs font-mono tabular-nums"
              />
              <input
                type="number"
                value={it.rate}
                onChange={(e) => setItems((prev) => prev.map((r, idx) => idx === i ? { ...r, rate: Number(e.target.value) || 0 } : r))}
                className="lk-input text-xs font-mono tabular-nums"
              />
              <button type="button" onClick={() => setItems((prev) => prev.filter((_, idx) => idx !== i))} className="lk-btn-secondary py-1.5 px-2 text-xs">
                ×
              </button>
            </div>
          ))}
          <button type="button" onClick={() => setItems((prev) => [...prev, { desc: 'New line item', qty: 1, rate: 100 }])} className="lk-btn-secondary py-1.5 px-3 text-xs">
            + Add line item
          </button>
        </div>
        <MetricGrid
          items={[
            { label: 'Subtotal', value: `$${subtotal.toFixed(2)}` },
            { label: `Tax (${taxRate}%)`, value: `$${tax.toFixed(2)}` },
            { label: 'Total due', value: `$${total.toFixed(2)}`, accent: true },
            { label: 'Line items', value: items.length },
          ]}
        />
        <div className="flex gap-2 justify-end">
          <CopyButton text={textExport} label="Copy invoice" />
          <DownloadButton primary label="Download TXT" onClick={() => downloadText(textExport, 'invoice.txt')} />
        </div>
      </div>
    );
  }

  const effectivePrice = price * (1 - discount / 100);
  const profit = effectivePrice - cost;
  const margin = effectivePrice > 0 ? (profit / effectivePrice) * 100 : 0;
  const markup = cost > 0 ? (profit / cost) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="lk-panel p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="lk-label">Cost / Principal ($)</label>
          <input type="number" value={cost} onChange={(e) => setCost(Number(e.target.value) || 0)} className="lk-input font-mono tabular-nums" />
        </div>
        <div>
          <label className="lk-label">Revenue / Price ($)</label>
          <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} className="lk-input font-mono tabular-nums" />
        </div>
        <div>
          <label className="lk-label">Discount / Fee (%)</label>
          <input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value) || 0)} className="lk-input font-mono tabular-nums" />
        </div>
      </div>
      <MetricGrid
        items={[
          { label: 'Net profit', value: `$${profit.toFixed(2)}`, accent: true },
          { label: 'Profit margin', value: `${margin.toFixed(2)}%` },
          { label: 'Markup / ROI', value: `${markup.toFixed(2)}%` },
          { label: 'Effective price', value: `$${effectivePrice.toFixed(2)}` },
        ]}
      />
    </div>
  );
}

/* ---------- 4. Math, Statistics & Science Workbench ---------- */
function safeEvalMath(expr: string): string {
  const cleaned = expr
    .replace(/\^/g, '**')
    .replace(/π/g, `${Math.PI}`)
    .replace(/\bpi\b/gi, `${Math.PI}`)
    .replace(/\bsqrt\(/gi, 'Math.sqrt(')
    .replace(/\bsin\(/gi, 'Math.sin(')
    .replace(/\bcos\(/gi, 'Math.cos(')
    .replace(/\btan\(/gi, 'Math.tan(')
    .replace(/\blog\(/gi, 'Math.log10(')
    .replace(/\bln\(/gi, 'Math.log(')
    .replace(/\babs\(/gi, 'Math.abs(');
  if (!/^[0-9+\-*/().,\sMathsqrtincoalgbe*]+$/.test(cleaned)) {
    return 'Invalid characters';
  }
  try {
    // eslint-disable-next-line no-new-func
    const val = Function(`"use strict"; return (${cleaned});`)();
    if (typeof val !== 'number' || !Number.isFinite(val)) return 'Undefined';
    return Number(val.toPrecision(12)).toString();
  } catch {
    return 'Syntax error';
  }
}

export function MathScienceWorkbench() {
  const [expr, setExpr] = useState('sqrt(144) + 25 * 4 - 12 / 3');
  const [dataset, setDataset] = useState('12, 18, 24, 24, 30, 36, 42, 54');

  const exprResult = useMemo(() => safeEvalMath(expr), [expr]);

  const stats = useMemo(() => {
    const nums = dataset
      .split(/[\s,;]+/)
      .map((s) => Number(s))
      .filter((n) => Number.isFinite(n))
      .sort((a, b) => a - b);
    if (nums.length === 0) return null;
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / nums.length;
    const mid = Math.floor(nums.length / 2);
    const median = nums.length % 2 === 0 ? (nums[mid - 1] + nums[mid]) / 2 : nums[mid];
    const variance = nums.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / nums.length;
    const std = Math.sqrt(variance);
    return { count: nums.length, sum, mean, median, std, min: nums[0], max: nums[nums.length - 1] };
  }, [dataset]);

  return (
    <div className="space-y-4">
      <div className="lk-panel p-4 space-y-3">
        <label className="lk-label" htmlFor="math-expr">Scientific expression evaluator</label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="math-expr"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            className="lk-input font-mono flex-1"
            placeholder="e.g. (50 * 1.18) + sqrt(81)"
          />
          <div className="rounded-lg border border-[#d6dbd8] dark:border-[#2a2e38] bg-[#f4f6f5] dark:bg-[#111318] px-4 py-2 font-mono font-bold text-lg tabular-nums text-[#0f8a48] dark:text-[#34f587] min-w-[140px] text-right">
            {exprResult}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11px] text-[#525866] dark:text-[#9aa3b2] font-mono">
          <span>Supports: +, -, *, /, ^, sqrt(), sin(), cos(), tan(), log(), ln(), abs(), pi</span>
        </div>
      </div>

      <div className="lk-panel p-4 space-y-3">
        <label className="lk-label" htmlFor="math-data">Dataset statistics (comma or space separated)</label>
        <textarea id="math-data" value={dataset} onChange={(e) => setDataset(e.target.value)} rows={3} className="lk-textarea font-mono text-sm" />
        {stats && (
          <MetricGrid
            items={[
              { label: 'Count', value: stats.count },
              { label: 'Mean (avg)', value: stats.mean.toFixed(3), accent: true },
              { label: 'Median', value: stats.median.toFixed(3) },
              { label: 'Std dev', value: stats.std.toFixed(3) },
            ]}
          />
        )}
        {stats && (
          <div className="flex flex-wrap gap-5 text-xs font-mono tabular-nums text-[#525866] dark:text-[#9aa3b2]">
            <span>Sum: {stats.sum}</span>
            <span>Min: {stats.min}</span>
            <span>Max: {stats.max}</span>
            <span>Range: {stats.max - stats.min}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- 5. Everyday Utility Workbench (Timer/Stopwatch, Random Picker, Date/Age, BMI) ---------- */
export function EverydayWorkbench({ toolId, toolName }: { toolId: string; toolName: string }) {
  const lower = `${toolId} ${toolName}`.toLowerCase();
  const isTimer = /timer|stopwatch|countdown|pomodoro|clock/.test(lower);
  const isBmi = /bmi|health|calorie|weight|body|macro/.test(lower);
  const isDate = /date|age|day|calendar|birthday|week/.test(lower);

  // Stopwatch state
  const [ms, setMs] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const start = Date.now() - ms;
    const id = setInterval(() => setMs(Date.now() - start), 50);
    return () => clearInterval(id);
  }, [running]);

  // Random picker state
  const [choices, setChoices] = useState('Option A\nOption B\nOption C\nOption D');
  const [picked, setPicked] = useState('—');

  // BMI state
  const [heightCm, setHeightCm] = useState(172);
  const [weightKg, setWeightKg] = useState(68);
  const bmi = weightKg / Math.pow(heightCm / 100, 2);
  const bmiCat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';

  // Date diff state
  const [d1, setD1] = useState('2000-01-01');
  const [d2, setD2] = useState(() => new Date().toISOString().slice(0, 10));
  const diffDays = Math.abs(Math.round((new Date(d2).getTime() - new Date(d1).getTime()) / 86400000));

  if (isTimer) {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const tenths = Math.floor((ms % 1000) / 100);
    return (
      <div className="lk-panel p-8 flex flex-col items-center gap-5">
        <div className="font-mono text-6xl font-bold tabular-nums tracking-tight">
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}.{tenths}
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={() => setRunning((r) => !r)} className="lk-btn-primary">
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{running ? 'Pause' : 'Start'}</span>
          </button>
          <button type="button" onClick={() => { setRunning(false); setMs(0); }} className="lk-btn-secondary">
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    );
  }

  if (isBmi) {
    return (
      <div className="space-y-4">
        <div className="lk-panel p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="lk-label">Height (cm)</label>
            <input type="number" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value) || 1)} className="lk-input font-mono tabular-nums" />
          </div>
          <div>
            <label className="lk-label">Weight (kg)</label>
            <input type="number" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value) || 1)} className="lk-input font-mono tabular-nums" />
          </div>
        </div>
        <MetricGrid
          items={[
            { label: 'BMI score', value: bmi.toFixed(1), accent: true },
            { label: 'Category', value: bmiCat },
            { label: 'Healthy min', value: `${(18.5 * Math.pow(heightCm / 100, 2)).toFixed(1)} kg` },
            { label: 'Healthy max', value: `${(24.9 * Math.pow(heightCm / 100, 2)).toFixed(1)} kg` },
          ]}
        />
      </div>
    );
  }

  if (isDate) {
    return (
      <div className="space-y-4">
        <div className="lk-panel p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="lk-label">Start date</label>
            <input type="date" value={d1} onChange={(e) => setD1(e.target.value)} className="lk-input font-mono" />
          </div>
          <div>
            <label className="lk-label">End date</label>
            <input type="date" value={d2} onChange={(e) => setD2(e.target.value)} className="lk-input font-mono" />
          </div>
        </div>
        <MetricGrid
          items={[
            { label: 'Total days', value: diffDays.toLocaleString(), accent: true },
            { label: 'Weeks', value: (diffDays / 7).toFixed(1) },
            { label: 'Approx months', value: (diffDays / 30.44).toFixed(1) },
            { label: 'Approx years', value: (diffDays / 365.25).toFixed(2) },
          ]}
        />
      </div>
    );
  }

  const pickOne = () => {
    const list = choices.split('\n').map((s) => s.trim()).filter(Boolean);
    if (list.length === 0) return;
    setPicked(list[Math.floor(Math.random() * list.length)]);
  };

  return (
    <div className="space-y-4">
      <div className="lk-panel p-4 space-y-3">
        <label className="lk-label">Items / options (one per line)</label>
        <textarea value={choices} onChange={(e) => setChoices(e.target.value)} rows={6} className="lk-textarea" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={pickOne} className="lk-btn-primary">
            <RefreshCw className="h-4 w-4" />
            <span>Generate / Pick</span>
          </button>
          <div className="font-display text-2xl font-bold text-[#0f8a48] dark:text-[#34f587]">
            {picked}
          </div>
        </div>
      </div>
    </div>
  );
}
