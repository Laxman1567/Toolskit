import type { ComponentType } from 'react';
import {
  Base64Tool,
  JsonFormatterTool,
  RegexTesterTool,
  UnixTimestampTool,
  UrlEncoderTool,
  UuidGeneratorTool,
} from './DevTools';
import { CaseConverterTool, SlugGeneratorTool } from './TextTools';
import { JwtDecoderTool } from './SecurityTools';
import { CsvToJsonTool, JsonToCsvTool } from './DataTools';
import {
  ColorPickerTool,
  ContrastCheckerTool,
  GradientGeneratorTool,
  SvgOptimizerTool,
} from './DesignTools';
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

// 28 live in-browser tools mapped cleanly to the 10 selected categories
export const BUILT_IN_TOOLS: Record<string, ComponentType> = {
  // PDF (pdf-lib)
  'merge-pdf': MergePdfTool,
  'split-pdf': SplitPdfTool,
  'rotate-pages': RotatePdfTool,
  'pdf-metadata': PdfMetadataTool,
  // Image (HTML5 Canvas)
  'image-compressor': ImageCompressorTool,
  'image-resizer': ImageResizerTool,
  'image-converter': ImageConverterTool,
  // Data
  'csv-to-json': CsvToJsonTool,
  'json-to-csv': JsonToCsvTool,
  // Developer
  'json-formatter': JsonFormatterTool,
  'base64-encoder': Base64Tool,
  'url-encoder': UrlEncoderTool,
  'regex-tester': RegexTesterTool,
  'uuid-generator': UuidGeneratorTool,
  'unix-timestamp': UnixTimestampTool,
  'jwt-decoder': JwtDecoderTool,
  'case-converter': CaseConverterTool,
  'slug-generator': SlugGeneratorTool,
  // Design
  'color-picker': ColorPickerTool,
  'contrast-checker': ContrastCheckerTool,
  'gradient-generator': GradientGeneratorTool,
  'svg-optimizer': SvgOptimizerTool,
  // Money & Math
  'emi-calculator': EmiCalculatorTool,
  'compound-interest': CompoundInterestTool,
  'percentage-calculator': PercentageCalculatorTool,
  'tip-calculator': TipCalculatorTool,
  // Everyday
  'unit-converter': UnitConverterTool,
  'qr-code-generator': QrCodeGeneratorTool,
};

export const BUILT_IN_TOOL_IDS = Object.keys(BUILT_IN_TOOLS);

export function hasBuiltInTool(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(BUILT_IN_TOOLS, id);
}
