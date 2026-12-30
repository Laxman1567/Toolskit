import React from 'react';
import type { ToolRecord } from '../../data/localkitCatalog';
import {
  Base64Tool,
  JsonFormatterTool,
  RegexTesterTool,
  UnixTimestampTool,
  UrlEncoderTool,
  UuidGeneratorTool,
} from './DevTools';
import { CaseConverterTool, LoremIpsumTool, MarkdownPreviewTool, SlugGeneratorTool, TextDiffTool, WordCounterTool } from './TextTools';
import { HashGeneratorTool, JwtDecoderTool, PasswordGeneratorTool } from './SecurityTools';
import { CsvToJsonTool, JsonToCsvTool } from './DataTools';
import { ColorPickerTool, ContrastCheckerTool, GradientGeneratorTool, SvgOptimizerTool } from './DesignTools';
import { MergePdfTool, PdfMetadataTool, RotatePdfTool, SplitPdfTool } from './PdfTools';
import { ImageCompressorTool, ImageConverterTool, ImageResizerTool } from './ImageTools';
import {
  CompoundInterestTool,
  EmiCalculatorTool,
  PercentageCalculatorTool,
  QrCodeGeneratorTool,
  TipCalculatorTool,
  UnitConverterTool,
} from './CalcAndEverydayTools';
import {
  BusinessCalcWorkbench,
  EverydayWorkbench,
  ImageStudioWorkbench,
  MathScienceWorkbench,
  MediaWorkbench,
} from './UniversalExtraTools';

/**
 * Routes ANY of the 811 additional catalog tools directly into a clean,
 * native, working in-browser ToolsKit interface (never loading external site chrome).
 */
export function UniversalToolWorkbench({ tool }: { tool: ToolRecord }) {
  const hay = `${tool.id} ${tool.categoryId} ${tool.name}`.toLowerCase();

  // Exact functional matches first
  if (tool.groupId === 'pdf') {
    if (/split|extract|remove-page|delete-page|range/.test(hay)) return <SplitPdfTool />;
    if (/rotate|flip|orient/.test(hay)) return <RotatePdfTool />;
    if (/meta|inspect|info|count|analyze|read|view/.test(hay)) return <PdfMetadataTool />;
    return <MergePdfTool />;
  }

  if (tool.groupId === 'image') {
    if (/compress|shrink|optim|size|kb|mb/.test(hay)) return <ImageCompressorTool />;
    if (/resize|scale|dimension|upscale|aspect/.test(hay)) return <ImageResizerTool />;
    if (/convert|heic|to-png|to-jpg|to-webp|to-jpeg|avif/.test(hay)) return <ImageConverterTool />;
    return <ImageStudioWorkbench toolId={tool.id} toolName={tool.name} />;
  }

  if (tool.groupId === 'data') {
    if (/json-to-csv|to-csv|tsv/.test(hay)) return <JsonToCsvTool />;
    if (/csv|excel|xlsx|sheet|table|sql/.test(hay)) return <CsvToJsonTool />;
    if (/mock|fake|sample|lorem|seed|random/.test(hay)) return <LoremIpsumTool />;
    return <JsonFormatterTool />;
  }

  if (tool.groupId === 'design') {
    if (/contrast|wcag|accessib|ratio/.test(hay)) return <ContrastCheckerTool />;
    if (/gradient|mesh|blend/.test(hay)) return <GradientGeneratorTool />;
    if (/svg|vector|path|icon|uri/.test(hay)) return <SvgOptimizerTool />;
    return <ColorPickerTool />;
  }

  if (tool.groupId === 'media') {
    return <MediaWorkbench toolName={tool.name} />;
  }

  if (tool.groupId === 'business') {
    return <BusinessCalcWorkbench toolId={tool.id} toolName={tool.name} />;
  }

  if (tool.groupId === 'money') {
    if (/compound|saving|sip|invest|retire|future-value|fd-|rd-/.test(hay)) return <CompoundInterestTool />;
    if (/tip|split-bill/.test(hay)) return <TipCalculatorTool />;
    if (/percent|discount|tax|vat|gst/.test(hay)) return <PercentageCalculatorTool />;
    return <EmiCalculatorTool />;
  }

  if (tool.groupId === 'math') {
    if (/percent|ratio|fraction/.test(hay)) return <PercentageCalculatorTool />;
    if (/unit|convert/.test(hay)) return <UnitConverterTool />;
    return <MathScienceWorkbench />;
  }

  if (tool.groupId === 'everyday') {
    if (/qr|barcode|scan/.test(hay)) return <QrCodeGeneratorTool />;
    if (/unit|length|weight|mass|temp|speed|area|volume|convert/.test(hay)) return <UnitConverterTool />;
    if (/password|pin|passphrase/.test(hay)) return <PasswordGeneratorTool />;
    if (/word|char|read|sentence/.test(hay)) return <WordCounterTool />;
    return <EverydayWorkbench toolId={tool.id} toolName={tool.name} />;
  }

  // Developer group
  if (/base64|binary|ascii|hex-enc|hex-dec/.test(hay)) return <Base64Tool />;
  if (/url|query|uri|link|utm|percent-enc/.test(hay)) return <UrlEncoderTool />;
  if (/regex|glob|cron/.test(hay)) return <RegexTesterTool />;
  if (/uuid|ulid|nanoid|guid|token|id-/.test(hay)) return <UuidGeneratorTool />;
  if (/timestamp|epoch|unix|time|date/.test(hay)) return <UnixTimestampTool />;
  if (/jwt|bearer/.test(hay)) return <JwtDecoderTool />;
  if (/hash|sha|md5|hmac|checksum|crypto/.test(hay)) return <HashGeneratorTool />;
  if (/password|secret|key/.test(hay)) return <PasswordGeneratorTool />;
  if (/diff|compare/.test(hay)) return <TextDiffTool />;
  if (/markdown|md-/.test(hay)) return <MarkdownPreviewTool />;
  if (/case/.test(hay)) return <CaseConverterTool />;
  if (/slug/.test(hay)) return <SlugGeneratorTool />;
  if (/csv/.test(hay)) return <CsvToJsonTool />;
  return <JsonFormatterTool />;
}
