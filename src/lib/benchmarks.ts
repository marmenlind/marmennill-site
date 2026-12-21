import rawData from "../data/benchmarks.json";

export interface AccuracyEntry {
  hits: number;
  total: number;
}

export interface CrystalSession {
  label: string;
  server: string;
  mode: string | null;
  isMarmennill: boolean;
  analysis_s: number | null;
  reopen_ms: number | null;
  cold_under_200: number;
  cold_total: number;
  steady_under_200: number;
  steady_total: number;
  steady_p50: number | null;
  steady_p95: number | null;
  dirty_p50: number | null;
  dirty_p95: number | null;
  parent_mb: number | null;
  peak_tree_mb: number | null;
  accuracy: Record<string, AccuracyEntry>;
}

export interface CrystalProject {
  id: string;
  title: string;
  loc: string;
  kind: string;
  sessions: CrystalSession[];
}

export interface CrossLangRow {
  id: string;
  language: string;
  server: string;
  fullServer: string;
  project: string;
  projectLabel: string;
  isMarmennill: boolean;
  nonblank_loc: number;
  total_loc: number;
  cold_first_ms: number;
  cold_analysis_s: number;
  warm_first_ms: number;
  warm_ready_ms: number;
  steady_p50: number;
  steady_p95: number;
  dirty_p50: number;
  dirty_p95: number;
  parent_mb: number;
  tree_mb: number;
  peak_tree_mb: number;
  hits: number;
  total_checks: number;
}

export interface CliRow {
  project: string;
  cursor: string;
  cache: string | null;
  hover_ms: number;
  context_ms: number | null;
  ratio: number | null;
}

export interface CapabilityServer {
  server: string;
  fullServer: string;
  language: string;
  version: string;
  isMarmennill: boolean;
  providers: string[];
}

export interface BenchmarkDataset {
  meta: {
    version: string;
    commit: string;
    date: string;
    crystal: string;
    seed: number;
    suite_version: string;
    probes_total: number;
    probes_per_project: number;
    steady_per_project: number;
  };
  crystal: CrystalProject[];
  crossLanguage: CrossLangRow[];
  capabilities: CapabilityServer[];
  cli: CliRow[];
}

export const benchmarks = rawData as BenchmarkDataset;

export interface CapabilityItem {
  key: string;
  label: string;
}

export interface CapabilityGroup {
  id: string;
  category: string;
  items: readonly CapabilityItem[];
}

export const CAPABILITY_GROUPS: readonly CapabilityGroup[] = [
  {
    id: "core",
    category: "Core",
    items: [
      { key: "definition", label: "Definition" },
      { key: "hover", label: "Hover" },
      { key: "completion", label: "Completion" },
      { key: "signatureHelp", label: "Signature help" },
    ],
  },
  {
    id: "navigation",
    category: "Navigation",
    items: [
      { key: "typeDefinition", label: "Type definition" },
      { key: "implementation", label: "Implementation" },
      { key: "declaration", label: "Declaration" },
      { key: "references", label: "References" },
      { key: "documentSymbol", label: "Document symbols" },
      { key: "workspaceSymbol", label: "Workspace symbols" },
      { key: "documentHighlight", label: "Document highlight" },
      { key: "callHierarchy", label: "Call hierarchy" },
      { key: "typeHierarchy", label: "Type hierarchy" },
    ],
  },
  {
    id: "refactoring",
    category: "Refactoring",
    items: [
      { key: "rename", label: "Rename" },
      { key: "codeAction", label: "Code actions" },
    ],
  },
  {
    id: "editing-ui",
    category: "Editing & UI",
    items: [
      { key: "documentFormatting", label: "Document formatting" },
      { key: "documentRangeFormatting", label: "Range formatting" },
      { key: "documentOnTypeFormatting", label: "On-type formatting" },
      { key: "semanticTokens", label: "Semantic tokens" },
      { key: "inlayHint", label: "Inlay hints" },
      { key: "foldingRange", label: "Folding ranges" },
      { key: "selectionRange", label: "Selection ranges" },
      { key: "codeLens", label: "Code lens" },
      { key: "documentLink", label: "Document links" },
      { key: "diagnostic", label: "Pull diagnostics" },
      { key: "executeCommand", label: "Execute command" },
    ],
  },
] as const;

export const FEATURE_COLUMNS = [
  { key: "definition", label: "Definition" },
  { key: "typeDefinition", label: "Type def" },
  { key: "hover", label: "Hover" },
  { key: "references", label: "References" },
  { key: "completion", label: "Completion" },
  { key: "rename", label: "Rename" },
  { key: "inlayHint", label: "Inlay hints" },
  { key: "dirty", label: "Dirty edits" },
] as const;

export function pct(hits: number, total: number): number {
  return total > 0 ? (100 * hits) / total : 0;
}

export function fmtPct(hits: number, total: number): string {
  const value = pct(hits, total);
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}

export function fmtMs(ms: number | null): string {
  if (ms === null) return "—";
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`;
  if (ms >= 100) return `${Math.round(ms)} ms`;
  if (ms >= 10) return `${ms.toFixed(1)} ms`;
  return `${ms.toFixed(2)} ms`;
}

export function fmtSec(sec: number | null): string {
  if (sec === null) return "—";
  return `${sec.toFixed(1)} s`;
}

export function fmtRam(mb: number | null): string {
  if (mb === null) return "—";
  if (mb >= 1000) return `${(mb / 1000).toFixed(2)} GB`;
  return `${Math.round(mb)} MB`;
}

export function fmtLoc(loc: number): string {
  return `${(loc / 1000).toFixed(1)}k`;
}

export function bestNumeric(
  values: Array<number | null>,
  higherIsBetter: boolean,
): number | null {
  let best: number | null = null;
  for (const v of values) {
    if (v === null) continue;
    if (best === null || (higherIsBetter ? v > best : v < best)) {
      best = v;
    }
  }
  return best;
}

export function isBest(
  value: number | null,
  best: number | null,
): boolean {
  if (value === null || best === null) return false;
  return Math.abs(value - best) < 1e-6;
}

export function cellHighlight(
  value: number | null,
  best: number | null,
  isMarmennill: boolean,
): string {
  if (!isBest(value, best)) return "";
  return isMarmennill ? "bg-mark font-semibold text-ink" : "bg-neutral-200 font-semibold text-ink";
}
