import React from 'react';
import {
  Archive,
  Atom,
  AudioLines,
  BadgeDollarSign,
  BarChart3,
  Binary,
  Blend,
  Braces,
  Briefcase,
  Calculator,
  Calendar,
  CaseSensitive,
  Clock,
  Code2,
  Combine,
  Compass,
  Contrast,
  Cpu,
  Crop,
  Database,
  Dices,
  Eraser,
  FileCode2,
  FileSearch,
  FileSpreadsheet,
  FileText,
  Film,
  Fingerprint,
  FlaskConical,
  GitBranch,
  GitCompare,
  Globe,
  HeartPulse,
  Image as ImageIcon,
  KeyRound,
  LayoutGrid,
  Link2,
  Lock,
  Mail,
  MapPin,
  Maximize2,
  Mic,
  Minimize2,
  Network,
  Palette,
  PenTool,
  Pipette,
  QrCode,
  Receipt,
  RefreshCw,
  Regex,
  RotateCw,
  Ruler,
  ScanBarcode,
  Scissors,
  Shapes,
  Sigma,
  Sparkles,
  Stamp,
  Table2,
  Type,
  Video,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { GROUP_MAP, type ToolRecord } from '../data/localkitCatalog';

export const GROUP_ICONS: Record<string, LucideIcon> = {
  pdf: FileText,
  image: ImageIcon,
  data: Database,
  design: Palette,
  media: Film,
  business: Briefcase,
  money: Wallet,
  math: Sigma,
  everyday: Compass,
  developer: Code2,
};

export function getGroupIcon(groupId: string): LucideIcon {
  return GROUP_ICONS[groupId] || LayoutGrid;
}

const TOOL_RULES: [RegExp, LucideIcon][] = [
  [/merge|combine|stitch|join|collage/, Combine],
  [/split|cut|trim|slice|extract-page/, Scissors],
  [/rotate|flip|orient/, RotateCw],
  [/compress|shrink|minify|optim|redu/, Minimize2],
  [/resize|scale|upscale|expand|enlarge/, Maximize2],
  [/crop/, Crop],
  [/metadata|inspect|exif|analyze|viewer|info/, FileSearch],
  [/remove-bg|background|erase|clean|strip/, Eraser],
  [/watermark|stamp|sign|signature/, Stamp],
  [/qr/, QrCode],
  [/barcode|ean|upc/, ScanBarcode],
  [/json/, Braces],
  [/csv|tsv|table|delim/, Table2],
  [/excel|xlsx|sheet|spreadsheet/, FileSpreadsheet],
  [/regex/, Regex],
  [/uuid|ulid|nanoid|fingerprint/, Fingerprint],
  [/jwt|password|encrypt|decrypt|protect|unlock|lock|secret/, Lock],
  [/hash|hmac|key|token|cipher/, KeyRound],
  [/url|link|mailto|utm|redirect|slug/, Link2],
  [/base64|binary|hex|encode|decode|ascii/, Binary],
  [/diff|compare/, GitCompare],
  [/git/, GitBranch],
  [/color|hex-to|rgb|hsl|oklch|cmyk|picker|palette/, Pipette],
  [/gradient|mesh|blend/, Blend],
  [/contrast|wcag/, Contrast],
  [/svg|vector|path|icon/, PenTool],
  [/font|typo|letter|kerning|text/, Type],
  [/case-convert/, CaseSensitive],
  [/gradient|shadow|border|css|flexbox|grid/, LayoutGrid],
  [/audio|mp3|wav|sound|tone|synth|noise|metronome|bpm/, AudioLines],
  [/video|mp4|webm|gif|fps|subtitle|srt/, Video],
  [/record|mic|voice/, Mic],
  [/emi|loan|mortgage|compound|interest|tax|vat|salary|gst|invest|roi|sip|budget|currency|savings/, BadgeDollarSign],
  [/invoice|receipt|bill|quote|po-|purchase-order/, Receipt],
  [/percent|tip|discount|margin|markup|calculator|calc|split-bill/, Calculator],
  [/unit|length|weight|mass|temp|speed|area|volume|convert/, Ruler],
  [/stat|chart|graph|mean|median|std|prob|regress|histogram/, BarChart3],
  [/chem|molar|ph-|element|periodic|stoich|solution/, FlaskConical],
  [/physic|velocity|force|energy|gravity|wave|kinetic|optics|pressure/, Atom],
  [/ohm|resistor|capacitor|circuit|volt|watt|amp|led|pcb|decibel/, Cpu],
  [/geom|triangle|circle|sphere|polygon|angle|pythag|cylinder|cone/, Shapes],
  [/random|dice|coin|wheel|pick|shuffle|bingo|lottery/, Dices],
  [/bmi|health|calorie|heart|sleep|water|pregnancy|macro|pace/, HeartPulse],
  [/map|gps|coord|lat|distance|bearing|compass/, MapPin],
  [/email|mail|smtp/, Mail],
  [/dns|ip-|subnet|cidr|port|http|network|ping|mac-|whois/, Network],
  [/markdown|html|xml|yaml|toml|sql|graphql|css-format|js-format|code-format/, FileCode2],
  [/timer|stopwatch|countdown|pomodoro|clock|epoch|timestamp|unix|timezone/, Clock],
  [/date|calendar|age|day|week|month|year|leap/, Calendar],
  [/zip|archive|tar|gzip|bundle/, Archive],
  [/ai-|prompt|summary|seo|og-|meta-tag|sitemap|robots/, Globe],
  [/convert|to-/, RefreshCw],
  [/gen-|art|pattern|spark|emoji|fancy/, Sparkles],
];

export function getToolIcon(tool: Pick<ToolRecord, 'id' | 'name' | 'groupId' | 'categoryId'>): LucideIcon {
  const hay = `${tool.id} ${tool.categoryId} ${tool.name}`.toLowerCase();
  for (const [re, Icon] of TOOL_RULES) {
    if (re.test(hay)) return Icon;
  }
  return getGroupIcon(tool.groupId);
}

export function GroupLogo({
  groupId,
  size = 'sm',
}: {
  groupId: string;
  size?: 'xs' | 'sm' | 'md';
}) {
  const grp = GROUP_MAP[groupId];
  const color = grp?.color || '#34f587';
  const Icon = getGroupIcon(groupId);
  const dim = size === 'xs' ? 'h-5 w-5 rounded-md' : size === 'md' ? 'h-9 w-9 rounded-xl' : 'h-6 w-6 rounded-lg';
  const ico = size === 'xs' ? 'h-3 w-3' : size === 'md' ? 'h-4.5 w-4.5' : 'h-3.5 w-3.5';

  return (
    <span
      className={`${dim} inline-flex items-center justify-center shrink-0 border`}
      style={{
        backgroundColor: `${color}22`,
        borderColor: `${color}55`,
        color,
      }}
      aria-hidden="true"
    >
      <Icon className={ico} strokeWidth={2.2} />
    </span>
  );
}

export function ToolLogo({
  tool,
  size = 'md',
}: {
  tool: Pick<ToolRecord, 'id' | 'name' | 'groupId' | 'categoryId'>;
  size?: 'sm' | 'md' | 'lg';
}) {
  const grp = GROUP_MAP[tool.groupId];
  const color = grp?.color || '#34f587';
  const Icon = getToolIcon(tool);
  const dim =
    size === 'sm'
      ? 'h-7 w-7 rounded-lg'
      : size === 'lg'
      ? 'h-12 w-12 rounded-2xl'
      : 'h-9 w-9 rounded-xl';
  const ico = size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-6 w-6' : 'h-4.5 w-4.5';

  return (
    <span
      className={`${dim} inline-flex items-center justify-center shrink-0 border transition-transform duration-150`}
      style={{
        backgroundColor: `${color}1f`,
        borderColor: `${color}4a`,
        color,
      }}
      aria-hidden="true"
    >
      <Icon className={ico} strokeWidth={2.1} />
    </span>
  );
}
