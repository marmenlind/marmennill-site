import rawData from "../data/benchmarks.json";

export interface AccuracyEntry {
  hits: number;
  total: number;
}

export interface CompletionRanking {
  total: number;
  top1: number;
  top5: number;
  mrr: number;
}

export interface SessionDiagnostics {
  syntax_err_ms: number | null;
  syntax_clear_ms: number | null;
  type_err_unsaved_ms: number | null;
  type_err_save_ms: number | null;
  type_clear_ms: number | null;
  clean_errors: number | null;
}

export interface SessionSaveCycle {
  noop_save_recompiled: boolean | null;
  noop_save_ms: number | null;
  edit_save_recompiled: boolean | null;
  edit_save_ms: number | null;
}

export interface CrystalSession {
  label: string;
  server: string;
  version: string;
  mode: string | null;
  isMarmennill: boolean;
  failure: string | null;
  analysis_s: number | null;
  reopen_ms: number | null;
  cold_under_200: number;
  cold_hits: number;
  cold_total: number;
  cold_p50: number | null;
  steady_under_200: number;
  steady_hits: number;
  steady_total: number;
  steady_p50: number | null;
  steady_p95: number | null;
  dirty_under_200: number;
  dirty_hits: number;
  dirty_total: number;
  dirty_p50: number | null;
  dirty_p95: number | null;
  parent_mb: number | null;
  peak_tree_mb: number | null;
  accuracy: Record<string, AccuracyEntry>;
  completion_ranking: CompletionRanking | null;
  diagnostics: SessionDiagnostics | null;
  save_cycle: SessionSaveCycle | null;
}

export interface CrystalProject {
  id: string;
  title: string;
  loc: string;
  kind: string;
  steady_total: number;
  dirty_total: number;
  opening_total: number;
  sessions: CrystalSession[];
}

export interface CrossLangRow {
  id: string;
  language: string;
  server: string;
  fullServer: string;
  version: string;
  fullVersion: string;
  repo: string;
  sha: string;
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
  source: string | null;
  hover_ms: number;
  context_ms: number | null;
  ratio: number | null;
}

export interface CapabilityServer {
  server: string;
  fullServer: string;
  language: string;
  version: string;
  shortVersion: string;
  isMarmennill: boolean;
  binary_mb: number | null;
  complete: boolean;
  providers: string[];
  pendingProviders: string[];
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
    steady_total: number;
    dirty_total: number;
    opening_total: number;
  };
  crystal: CrystalProject[];
  crystalCapabilities: CapabilityServer[];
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

export interface FeatureItem {
  key: string;
  label: string;
  kind?: "accuracy" | "completionRank";
}

export interface FeatureGroup {
  id: string;
  category: string;
  defaultOpen: boolean;
  items: readonly FeatureItem[];
}

export const FEATURE_GROUPS: readonly FeatureGroup[] = [
  {
    id: "core",
    category: "Core & navigation",
    defaultOpen: true,
    items: [
      { key: "definition", label: "Definition" },
      { key: "typeDefinition", label: "Type definition" },
      { key: "implementation", label: "Implementation" },
      { key: "hover", label: "Hover" },
      { key: "references", label: "References" },
      { key: "completion", label: "Completion" },
      { key: "completionRank", label: "Completion rank (Top-1 / Top-5)", kind: "completionRank" },
      { key: "rename", label: "Rename" },
      { key: "prepareRename", label: "Prepare rename" },
      { key: "inlayHint", label: "Inlay hints" },
      { key: "signatureHelp", label: "Signature help" },
    ],
  },
  {
    id: "structural",
    category: "Structural & formatting",
    defaultOpen: false,
    items: [
      { key: "documentSymbol", label: "Document symbols" },
      { key: "workspaceSymbol", label: "Workspace symbols" },
      { key: "documentHighlight", label: "Document highlight" },
      { key: "semanticTokens", label: "Semantic tokens" },
      { key: "foldingRange", label: "Folding ranges" },
      { key: "selectionRange", label: "Selection ranges" },
      { key: "formatting", label: "Formatting" },
      { key: "rangeFormatting", label: "Range formatting" },
    ],
  },
  {
    id: "editing",
    category: "Editing & safety",
    defaultOpen: false,
    items: [
      { key: "codeAction", label: "Code actions" },
      { key: "dirty", label: "Unsaved edits" },
      { key: "broken", label: "Broken syntax" },
      { key: "crossDirty", label: "Cross-file dirty" },
      { key: "negative", label: "Non-symbol sites" },
    ],
  },
] as const;

export interface CrystalColumnSpec {
  key: string;
  server: string;
  title: string;
  version: string;
  modeLabel: string;
  shortLabel: string;
  isMarmennill: boolean;
  barTone: string;
  groupStart: boolean;
}

export function crystalServerVersion(server: string): string {
  return (
    benchmarks.crystalCapabilities.find((s) => s.server === server)?.shortVersion ?? ""
  );
}

export function serverWithVersion(server: string, version?: string): string {
  const ver = version ?? crystalServerVersion(server);
  return ver ? `${server} ${ver}` : server;
}

export function resolveCrystalSession(
  project: CrystalProject,
  colKey: string,
): CrystalSession | undefined {
  const byLabel = new Map(project.sessions.map((s) => [s.label, s]));
  if (colKey === "microlite") {
    return byLabel.get("microlite (src/db.cr)") ?? byLabel.get("microlite");
  }
  if (colKey === "microlite (--macros)") {
    return (
      byLabel.get("microlite (--macros, src/db.cr)") ??
      byLabel.get("microlite (--macros)")
    );
  }
  if (colKey === "clear-ls (disk cache)") {
    return (
      byLabel.get("clear-ls (src/kemal.cr)") ??
      byLabel.get("clear-ls (src/db.cr)") ??
      byLabel.get("clear-ls (disk cache)") ??
      byLabel.get("clear-ls (cold)")
    );
  }
  return byLabel.get(colKey);
}

function accuracyEqual(
  a: Record<string, AccuracyEntry>,
  b: Record<string, AccuracyEntry>,
): boolean {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const k of keysA) {
    const ea = a[k];
    const eb = b[k];
    if (!eb || ea.hits !== eb.hits || ea.total !== eb.total) return false;
  }
  return true;
}

function microliteMacrosDiffers(projects: CrystalProject[]): boolean {
  for (const proj of projects) {
    const base = resolveCrystalSession(proj, "microlite");
    const macros = resolveCrystalSession(proj, "microlite (--macros)");
    if (!base || !macros) continue;
    if (!accuracyEqual(base.accuracy, macros.accuracy)) {
      return true;
    }
    const baseUnsaved = base.diagnostics?.type_err_unsaved_ms !== null;
    const macrosUnsaved = macros.diagnostics?.type_err_unsaved_ms !== null;
    if (baseUnsaved !== macrosUnsaved) {
      return true;
    }
  }
  return false;
}

export function buildCrystalColumns(projects: CrystalProject[]): CrystalColumnSpec[] {
  const labels = new Set(projects.flatMap((p) => p.sessions.map((s) => s.label)));
  const mVer = crystalServerVersion("marmennill");
  const cVer = crystalServerVersion("clear-ls");
  const miVer = crystalServerVersion("microlite");
  const crVer = crystalServerVersion("crystalline");
  const rawCols: Array<Omit<CrystalColumnSpec, "groupStart">> = [
    {
      key: "marmennill (disk cache)",
      server: "marmennill",
      title: "marmennill",
      version: mVer,
      modeLabel: "compiled",
      shortLabel: `${serverWithVersion("marmennill", mVer)} (compiled)`,
      isMarmennill: true,
      barTone: "bg-ink",
    },
    {
      key: "marmennill (lightweight)",
      server: "marmennill",
      title: "marmennill",
      version: mVer,
      modeLabel: "AST-only",
      shortLabel: `${serverWithVersion("marmennill", mVer)} (AST-only)`,
      isMarmennill: true,
      barTone: "bg-neutral-700",
    },
    {
      key: "clear-ls (disk cache)",
      server: "clear-ls",
      title: "clear-ls",
      version: cVer,
      modeLabel: "hybrid",
      shortLabel: `${serverWithVersion("clear-ls", cVer)} (hybrid)`,
      isMarmennill: false,
      barTone: "bg-neutral-500",
    },
  ];

  if (labels.has("clear-ls (no compiler)")) {
    rawCols.push({
      key: "clear-ls (no compiler)",
      server: "clear-ls",
      title: "clear-ls",
      version: cVer,
      modeLabel: "no compiler",
      shortLabel: `${serverWithVersion("clear-ls", cVer)} (no compiler)`,
      isMarmennill: false,
      barTone: "bg-neutral-500",
    });
  }

  rawCols.push({
    key: "microlite",
    server: "microlite",
    title: "microlite",
    version: miVer,
    modeLabel: "static",
    shortLabel: `${serverWithVersion("microlite", miVer)} (static)`,
    isMarmennill: false,
    barTone: "bg-neutral-500",
  });

  if (labels.has("microlite (--macros)") && microliteMacrosDiffers(projects)) {
    rawCols.push({
      key: "microlite (--macros)",
      server: "microlite",
      title: "microlite",
      version: miVer,
      modeLabel: "--macros",
      shortLabel: `${serverWithVersion("microlite", miVer)} (--macros)`,
      isMarmennill: false,
      barTone: "bg-neutral-500",
    });
  }

  rawCols.push({
    key: "crystalline",
    server: "crystalline",
    title: "crystalline",
    version: crVer,
    modeLabel: "compiled",
    shortLabel: `${serverWithVersion("crystalline", crVer)} (compiled)`,
    isMarmennill: false,
    barTone: "bg-neutral-400",
  });

  return rawCols.map((col, idx) => ({
    ...col,
    groupStart: idx > 0 && rawCols[idx - 1].server !== col.server,
  }));
}

export function aggregatePhase(
  projects: CrystalProject[],
  colKey: string,
  phase: "cold" | "steady" | "dirty",
): { hits: number; under200: number; total: number } {
  let hits = 0;
  let under200 = 0;
  let total = 0;
  for (const proj of projects) {
    const sess = resolveCrystalSession(proj, colKey);
    if (!sess) continue;
    if (phase === "cold") {
      hits += sess.cold_hits;
      under200 += sess.cold_under_200;
      total += sess.cold_total;
    } else if (phase === "steady") {
      hits += sess.steady_hits;
      under200 += sess.steady_under_200;
      total += sess.steady_total;
    } else {
      hits += sess.dirty_hits;
      under200 += sess.dirty_under_200;
      total += sess.dirty_total;
    }
  }
  return { hits, under200, total };
}

export function aggregateFeature(
  projects: CrystalProject[],
  colKey: string,
  featureKey: string,
): AccuracyEntry | null {
  let hits = 0;
  let total = 0;
  let seen = false;
  for (const proj of projects) {
    const sess = resolveCrystalSession(proj, colKey);
    const entry = sess?.accuracy[featureKey];
    if (!entry) continue;
    seen = true;
    hits += entry.hits;
    total += entry.total;
  }
  return seen ? { hits, total } : null;
}

export function aggregateFeatureGroup(
  projects: CrystalProject[],
  colKey: string,
  group: FeatureGroup,
): AccuracyEntry | null {
  let hits = 0;
  let total = 0;
  let seen = false;
  for (const item of group.items) {
    if (item.kind === "completionRank") continue;
    const agg = aggregateFeature(projects, colKey, item.key);
    if (!agg) continue;
    seen = true;
    hits += agg.hits;
    total += agg.total;
  }
  return seen ? { hits, total } : null;
}

export function aggregateCompletionRanking(
  projects: CrystalProject[],
  colKey: string,
): CompletionRanking | null {
  let total = 0;
  let top1 = 0;
  let top5 = 0;
  let weightedMrr = 0;
  for (const proj of projects) {
    const rank = resolveCrystalSession(proj, colKey)?.completion_ranking;
    if (!rank || !rank.total) continue;
    total += rank.total;
    top1 += rank.top1;
    top5 += rank.top5;
    weightedMrr += rank.mrr * rank.total;
  }
  if (!total) return null;
  return {
    total,
    top1,
    top5,
    mrr: Math.round((weightedMrr / total) * 1000) / 1000,
  };
}

export interface BarCompareItem {
  label: string;
  valuePct: number;
  valueText: string;
  emphasize: boolean;
}

export interface BarCompareGroup {
  title: string;
  note: string;
  badge?: string;
  bars: BarCompareItem[];
}

export function buildCacheReopenGroups(projects: CrystalProject[]): BarCompareGroup[] {
  const coldBuilds = projects
    .map((p) => p.sessions.find((s) => s.label === "marmennill (cold compile)")?.analysis_s ?? 0);
  const maxMs = Math.max(...coldBuilds.map((s) => s * 1000), 1);

  const groups: BarCompareGroup[] = [];
  for (const proj of projects) {
    const byLabel = new Map(proj.sessions.map((s) => [s.label, s]));
    const cold = byLabel.get("marmennill (cold compile)");
    const warm = byLabel.get("marmennill (disk cache)");
    if (!cold || !warm || cold.analysis_s === null || warm.reopen_ms === null) continue;
    const coldMs = cold.analysis_s * 1000;
    const ratio = coldMs / warm.reopen_ms;
    groups.push({
      title: proj.title,
      note: `${fmtPct(cold.cold_under_200, cold.cold_total)} to ${fmtPct(warm.cold_under_200, warm.cold_total)} instant on open`,
      badge: `${Math.round(ratio)}× faster`,
      bars: [
        {
          label: "first open",
          valuePct: Math.max(1.5, (100 * coldMs) / maxMs),
          valueText: fmtSec(cold.analysis_s),
          emphasize: false,
        },
        {
          label: "cached reopen",
          valuePct: Math.max(1.5, (100 * warm.reopen_ms) / maxMs),
          valueText: fmtMs(warm.reopen_ms),
          emphasize: true,
        },
      ],
    });
  }
  return groups;
}

export function buildConfigFlagGroups(projects: CrystalProject[]): BarCompareGroup[] {
  const byProj = new Map(
    projects.map((p) => [p.id, new Map(p.sessions.map((s) => [s.label, s]))]),
  );
  const lv = byProj.get("lavinmq");
  const km = byProj.get("kemal");
  const db = byProj.get("crystal-db");

  const dbMicroRaw = db?.get("microlite");
  const dbMicroCfg = db?.get("microlite (src/db.cr)");
  const kmClrRaw = km?.get("clear-ls (cold)");
  const kmClrCfg = km?.get("clear-ls (src/kemal.cr)");
  const dbClrRaw = db?.get("clear-ls (cold)");
  const dbClrCfg = db?.get("clear-ls (src/db.cr)");
  const lvMicro = lv?.get("microlite");
  const lvMacros = lv?.get("microlite (--macros)");

  const ramMax = Math.max(
    kmClrRaw?.peak_tree_mb ?? 0,
    dbClrRaw?.peak_tree_mb ?? 0,
    lvMacros?.peak_tree_mb ?? 0,
    4000,
  );

  const groups: BarCompareGroup[] = [];

  if (dbMicroRaw && dbMicroCfg) {
    groups.push({
      title: `crystal-db (${serverWithVersion("microlite")})`,
      note: "saved-file accuracy",
      bars: [
        {
          label: "no config",
          valuePct: pct(dbMicroRaw.steady_under_200, dbMicroRaw.steady_total),
          valueText: fmtPct(dbMicroRaw.steady_under_200, dbMicroRaw.steady_total),
          emphasize: false,
        },
        {
          label: ".microlite.json",
          valuePct: pct(dbMicroCfg.steady_under_200, dbMicroCfg.steady_total),
          valueText: fmtPct(dbMicroCfg.steady_under_200, dbMicroCfg.steady_total),
          emphasize: true,
        },
      ],
    });
  }

  if (kmClrRaw && kmClrCfg && kmClrRaw.peak_tree_mb !== null && kmClrCfg.peak_tree_mb !== null) {
    groups.push({
      title: `kemal (${serverWithVersion("clear-ls")})`,
      note: `peak RAM, ${kmClrRaw.diagnostics?.clean_errors ?? 0} to ${kmClrCfg.diagnostics?.clean_errors ?? 0} errors`,
      bars: [
        {
          label: "no config",
          valuePct: Math.max(1.5, (100 * kmClrRaw.peak_tree_mb) / ramMax),
          valueText: fmtRam(kmClrRaw.peak_tree_mb),
          emphasize: false,
        },
        {
          label: "compiler.entries",
          valuePct: Math.max(1.5, (100 * kmClrCfg.peak_tree_mb) / ramMax),
          valueText: fmtRam(kmClrCfg.peak_tree_mb),
          emphasize: true,
        },
      ],
    });
  }

  if (dbClrRaw && dbClrCfg && dbClrRaw.peak_tree_mb !== null && dbClrCfg.peak_tree_mb !== null) {
    groups.push({
      title: `crystal-db (${serverWithVersion("clear-ls")})`,
      note: `peak RAM, ${dbClrRaw.diagnostics?.clean_errors ?? 0} to ${dbClrCfg.diagnostics?.clean_errors ?? 0} errors`,
      bars: [
        {
          label: "no config",
          valuePct: Math.max(1.5, (100 * dbClrRaw.peak_tree_mb) / ramMax),
          valueText: fmtRam(dbClrRaw.peak_tree_mb),
          emphasize: false,
        },
        {
          label: "compiler.entries",
          valuePct: Math.max(1.5, (100 * dbClrCfg.peak_tree_mb) / ramMax),
          valueText: fmtRam(dbClrCfg.peak_tree_mb),
          emphasize: true,
        },
      ],
    });
  }

  if (lvMicro && lvMacros && !microliteMacrosDiffers(projects) && lvMicro.peak_tree_mb !== null && lvMacros.peak_tree_mb !== null) {
    groups.push({
      title: `lavinmq (${serverWithVersion("microlite")})`,
      note: "peak RAM, 0 accuracy gain",
      bars: [
        {
          label: "default",
          valuePct: Math.max(1.5, (100 * lvMicro.peak_tree_mb) / ramMax),
          valueText: fmtRam(lvMicro.peak_tree_mb),
          emphasize: true,
        },
        {
          label: "--macros",
          valuePct: Math.max(1.5, (100 * lvMacros.peak_tree_mb) / ramMax),
          valueText: fmtRam(lvMacros.peak_tree_mb),
          emphasize: false,
        },
      ],
    });
  }

  return groups;
}

export function formatCliCacheNote(row: CliRow): string {
  return row.source === "Compiled snapshot" ? "from disk snapshot" : "from AST analyzer";
}

export function shortFailure(failure: string | null): string | null {
  if (!failure) return null;
  if (failure.startsWith("SIGSEGV")) return "SIGSEGV";
  if (failure.startsWith("timeout")) return "timeout";
  if (failure.startsWith("exit ")) {
    return failure.split(" at ")[0].split(" during ")[0];
  }
  return failure.slice(0, 18);
}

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

export function fmtMb(mb: number | null): string {
  if (mb === null) return "—";
  return `${mb.toFixed(1)} MB`;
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
