import type { ToolRecord } from '../../data/localkitCatalog';

export interface ToolAttribute {
  label: string;
  value: string;
}

export function getToolAttributes(tool: ToolRecord): {
  specs: ToolAttribute[];
  options: string[];
} {
  const hay = `${tool.id} ${tool.categoryId} ${tool.name} ${tool.description}`.toLowerCase();

  // Common privacy & execution attributes
  const base: ToolAttribute[] = [
    { label: 'Processing', value: '100% Browser-local' },
    { label: 'Uploads', value: 'None (Private)' },
  ];

  if (tool.groupId === 'pdf') {
    const ops: string[] = ['Local PDF parsing', 'Page index preservation'];
    if (/merge|combine/.test(hay)) ops.push('Multi-file queue', 'Drag reorder');
    if (/split|extract/.test(hay)) ops.push('Range syntax (1-3, 5)', 'Single page export');
    if (/rotate/.test(hay)) ops.push('Lossless 90°/180°/270°', 'Orientation fix');
    if (/meta|info|inspect/.test(hay)) ops.push('Title/Author/Creator', 'Page dimensions (pt)');
    if (/compress|optimi/.test(hay)) ops.push('Size reduction', 'Quality presets');
    if (/watermark|stamp|sign/.test(hay)) ops.push('Position controls', 'Opacity & angle');
    if (/protect|lock|unlock/.test(hay)) ops.push('Access check', 'Encryption metadata');
    return {
      specs: [
        { label: 'Input format', value: 'PDF (.pdf)' },
        { label: 'Output format', value: /to-image|to-png|to-jpg/.test(hay) ? 'PNG / JPG' : 'PDF (.pdf)' },
        { label: 'Engine', value: 'pdf-lib (WASM/JS)' },
        ...base,
      ],
      options: ops,
    };
  }

  if (tool.groupId === 'image') {
    const ops: string[] = ['Live canvas preview', 'Instant download'];
    if (/compress/.test(hay)) ops.push('Quality slider (10–98%)', 'Byte savings delta');
    if (/resize|scale/.test(hay)) ops.push('Width & height (px)', 'Aspect ratio lock');
    if (/crop|aspect/.test(hay)) ops.push('Free / 1:1 / 4:3 / 16:9 / 9:16', 'Pixel-exact trim');
    if (/rotate|flip|mirror/.test(hay)) ops.push('Rotate 0°–270°', 'Flip horizontal & vertical');
    if (/blur|sharpen|filter|gray|sepia|invert|bright|contrast|hue|saturat/.test(hay)) {
      ops.push('Brightness, contrast & saturation', 'Blur, sepia, hue & invert');
    }
    if (/border|frame|round|corner|shadow/.test(hay)) ops.push('Border width & color', 'Corner radius & bg fill');
    if (/watermark|text|meme/.test(hay)) ops.push('Custom text overlay', 'Position, size & opacity');
    if (ops.length < 4) ops.push('Tone & color filters', 'Rounded corners & borders', 'Watermark & background fill');
    return {
      specs: [
        { label: 'Input formats', value: 'PNG, JPG, WebP, GIF, SVG' },
        { label: 'Output formats', value: 'PNG, JPEG, WebP' },
        { label: 'Engine', value: 'HTML5 2D Canvas' },
        ...base,
      ],
      options: ops,
    };
  }

  if (tool.groupId === 'data') {
    const ops = ['Instant parse & preview', 'Copy & file download'];
    if (/csv|tsv/.test(hay)) ops.push('Delimiter (Comma/Semi/Tab)', 'Header row detection');
    if (/json/.test(hay)) ops.push('Pretty print / Minify', 'Schema & key count');
    if (/excel|xlsx/.test(hay)) ops.push('Tabular preview', 'UTF-8 safe export');
    if (/mock|fake|sample/.test(hay)) ops.push('Batch row count', 'Deterministic seed');
    return {
      specs: [
        { label: 'Input format', value: /csv|tsv/.test(hay) ? 'CSV / TSV' : 'JSON / Tabular' },
        { label: 'Output format', value: /to-csv/.test(hay) ? 'CSV (.csv)' : 'JSON / Table' },
        { label: 'Encoding', value: 'UTF-8 RFC 4180' },
        ...base,
      ],
      options: ops,
    };
  }

  if (tool.groupId === 'design') {
    const ops = ['Live visual preview', 'One-click CSS copy'];
    if (/color|hex|rgb|hsl|oklch|picker/.test(hay)) ops.push('HEX / RGB / HSL / CSS var', '9-step tints & shades');
    if (/contrast|wcag/.test(hay)) ops.push('WCAG 2.1 AA & AAA', 'Normal & large text');
    if (/gradient/.test(hay)) ops.push('Linear / Radial / Conic', 'Multi-stop angle control');
    if (/svg/.test(hay)) ops.push('Whitespace & comment strip', 'CSS Data URI encode');
    return {
      specs: [
        { label: 'Color spaces', value: 'HEX, RGB, HSL, CSS' },
        { label: 'Export', value: /svg/.test(hay) ? 'SVG & Data URI' : 'CSS rule / Variable' },
        { label: 'Preview', value: 'Real-time reactive' },
        ...base,
      ],
      options: ops,
    };
  }

  if (tool.groupId === 'media') {
    return {
      specs: [
        { label: 'Media types', value: /audio|sound|mp3|wav|tone/.test(hay) ? 'MP3, WAV, OGG, M4A' : 'MP4, WebM, MOV, Audio' },
        { label: 'Playback', value: '0.5× to 2× speed control' },
        { label: 'Synth engine', value: 'Web Audio API (Hz)' },
        ...base,
      ],
      options: ['Local metadata & duration', 'Variable speed playback', 'Frequency sine wave tester', 'Zero media upload'],
    };
  }

  if (tool.groupId === 'business') {
    const isInv = /invoice|receipt|quote|bill|proposal/.test(hay);
    return {
      specs: [
        { label: 'Mode', value: isInv ? 'Document / Invoice builder' : 'Margin & pricing calculator' },
        { label: 'Tax support', value: 'Custom percentage (%)' },
        { label: 'Export', value: isInv ? 'Formatted TXT & Copy' : 'Real-time KPI breakdown' },
        ...base,
      ],
      options: isInv
        ? ['Dynamic line items', 'Auto subtotal & tax', 'Custom sender/client', 'One-click download']
        : ['Cost & revenue inputs', 'Discount / fee modeling', 'Net profit & margin %', 'Markup / ROI %'],
    };
  }

  if (tool.groupId === 'money') {
    return {
      specs: [
        { label: 'Currency math', value: 'Tabular fixed precision' },
        { label: 'Compounding', value: /compound|saving|sip/.test(hay) ? 'Monthly contribution & growth' : 'Amortized monthly payment' },
        { label: 'Output', value: 'Breakdown & totals' },
        ...base,
      ],
      options: ['Live recalculation', 'Principal vs interest ratio', 'Year-by-year table', 'Responsive number inputs'],
    };
  }

  if (tool.groupId === 'math') {
    return {
      specs: [
        { label: 'Precision', value: 'IEEE 754 (12 sig digits)' },
        { label: 'Functions', value: 'sqrt, sin, cos, tan, log, ln, abs' },
        { label: 'Dataset stats', value: 'Mean, median, std dev, range' },
        ...base,
      ],
      options: ['Safe expression parser', 'Comma/space list parsing', 'Instant unit & % solvers', 'Tabular numeric alignment'],
    };
  }

  if (tool.groupId === 'everyday') {
    return {
      specs: [
        { label: 'Category', value: tool.categoryId || 'Everyday utility' },
        { label: 'Output', value: /qr/.test(hay) ? 'Scannable PNG & SVG' : 'Instant interactive result' },
        { label: 'Offline ready', value: 'Yes' },
        ...base,
      ],
      options: /qr/.test(hay)
        ? ['Custom size (160–512px)', 'FG/BG color pickers', 'PNG & vector SVG export']
        : ['One-click copy/reset', 'Fast keyboard inputs', 'Works on mobile & desktop'],
    };
  }

  // Developer group
  const devOps = ['Instant live output', 'Syntax error feedback'];
  if (/json/.test(hay)) devOps.push('2/4 space indent & minify', 'A–Z key sorting', 'Depth & byte stats');
  if (/base64/.test(hay)) devOps.push('UTF-8 safe encode/decode', 'URL-safe alphabet toggle');
  if (/url|query/.test(hay)) devOps.push('Percent encode/decode', 'Host, path & params table');
  if (/regex/.test(hay)) devOps.push('Flags g / i / m / s', 'Live highlight & capture groups');
  if (/uuid|id/.test(hay)) devOps.push('CSPRNG UUID v4 & tokens', 'Batch up to 100 IDs');
  if (/jwt/.test(hay)) devOps.push('Header & payload decode', 'Expiration status check');
  if (/hash|sha/.test(hay)) devOps.push('SHA-1 / 256 / 384 / 512', 'Text or local file checksum');
  if (/timestamp|epoch|unix/.test(hay)) devOps.push('Live ticking epoch', 'Seconds/ms auto-detect');
  if (devOps.length < 4) devOps.push('Copy & download output', 'Monospace tabular view');

  return {
    specs: [
      { label: 'Input / Output', value: 'Plain text / UTF-8' },
      { label: 'Crypto / Engine', value: /hash|uuid|password/.test(hay) ? 'Web Crypto API' : 'Native JS runtime' },
      { label: 'Formatting', value: 'Monospace tabular' },
      ...base,
    ],
    options: devOps,
  };
}
