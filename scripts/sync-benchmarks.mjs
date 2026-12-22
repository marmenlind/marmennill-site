#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
function getArg(flag, fallback) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && idx + 1 < args.length) return path.resolve(args[idx + 1]);
  return fallback;
}

const CRYSTAL_IN = getArg(
  "--crystal",
  path.resolve(ROOT, "..", "marmennill", "benchmarks", "results", "0.21.0.json"),
);
const XLANG_IN = getArg(
  "--xlang",
  path.resolve(ROOT, "..", "marmennill", "benchmarks", "cross_language", "results", "0.21.0.json"),
);
const OUT_PATH = getArg("--out", path.join(ROOT, "src", "data", "benchmarks.json"));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const STANDARD_PROVIDERS = [
  "definition",
  "typeDefinition",
  "declaration",
  "implementation",
  "hover",
  "references",
  "completion",
  "rename",
  "inlayHint",
  "signatureHelp",
  "documentSymbol",
  "workspaceSymbol",
  "documentHighlight",
  "semanticTokens",
  "foldingRange",
  "selectionRange",
  "documentFormatting",
  "documentRangeFormatting",
  "documentOnTypeFormatting",
  "codeAction",
  "codeLens",
  "documentLink",
  "diagnostic",
  "executeCommand",
  "callHierarchy",
  "typeHierarchy",
];
const STANDARD_PROVIDER_SET = new Set(STANDARD_PROVIDERS);

const LEGACY_CAPTURED_PROVIDERS = new Set([
  "definition",
  "typeDefinition",
  "implementation",
  "hover",
  "references",
  "completion",
  "rename",
  "inlayHint",
  "signatureHelp",
  "documentSymbol",
  "workspaceSymbol",
  "documentHighlight",
  "semanticTokens",
  "foldingRange",
  "selectionRange",
  "documentFormatting",
  "documentRangeFormatting",
  "codeAction",
  "callHierarchy",
  "typeHierarchy",
]);

const PROJECT_META = {
  lavinmq: { title: "LavinMQ", loc: "33.4k LOC", kind: "Application" },
  marmennill: { title: "Marmennill", loc: "32.4k LOC", kind: "Application" },
  kemal: { title: "Kemal", loc: "1.8k LOC", kind: "Library" },
  "crystal-db": { title: "crystal-db", loc: "2.4k LOC", kind: "Targetless library" },
};

const CRYSTAL_SERVER_ORDER = ["marmennill", "clear-ls", "microlite", "crystalline"];

const CRYSTAL_SERVER_VERSIONS = {
  marmennill: (xl) => xl.versions?.marmennill ?? "0.21.0",
  "clear-ls": () => "0.28.0",
  microlite: () => "0.44.1",
  crystalline: () => "0.20.0",
};

const XLANG_META = [
  { id: "crystal", language: "Crystal", server: "marmennill", fullServer: "marmennill", versionKey: "marmennill", projectLabel: "lavinmq", isMarmennill: true },
  { id: "crystal_marmennill", language: "Crystal", server: "marmennill", fullServer: "marmennill", versionKey: "marmennill", projectLabel: "self", isMarmennill: true },
  { id: "go", language: "Go", server: "gopls", fullServer: "gopls", versionKey: "gopls", projectLabel: "ergo", isMarmennill: false },
  { id: "rust", language: "Rust", server: "rust-analyzer", fullServer: "rust-analyzer", versionKey: "rust-analyzer", projectLabel: "ripgrep", isMarmennill: false },
  { id: "zig", language: "Zig", server: "zls", fullServer: "zls", versionKey: "zls", projectLabel: "self", isMarmennill: false },
  { id: "typescript", language: "TypeScript", server: "tsserver", fullServer: "typescript-language-server", versionKey: "typescript", projectLabel: "typedoc", isMarmennill: false },
  { id: "python", language: "Python", server: "pyright", fullServer: "pyright", versionKey: "pyright", projectLabel: "pytest", isMarmennill: false },
];

function shortReleaseVersion(raw) {
  const m = String(raw ?? "").match(/(\d+\.\d+\.\d+)/);
  return m ? m[1] : "";
}

function roundTo(val, digits) {
  if (val === null || val === undefined || Number.isNaN(val)) return null;
  const factor = 10 ** digits;
  return Math.round(val * factor) / factor;
}

function formatDate(iso) {
  const m = String(iso ?? "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(iso ?? "");
  const day = Number(m[3]);
  const month = MONTHS[Number(m[2]) - 1] ?? m[2];
  return `${day} ${month} ${m[1]}`;
}

function normalizeProviders(list) {
  const mapped = new Set();
  for (const raw of list ?? []) {
    const key =
      raw === "formatting"
        ? "documentFormatting"
        : raw === "rangeFormatting"
          ? "documentRangeFormatting"
          : raw;
    if (STANDARD_PROVIDER_SET.has(key)) mapped.add(key);
  }
  return [...mapped].sort();
}

function parseHoverSource(raw) {
  if (!raw) return null;
  if (raw.includes("compiled_snapshot")) return "Compiled snapshot";
  if (raw.includes("lightweight_fallback")) return "AST analyzer";
  return raw.replace(/\u00B7/g, "/").replace(/^\[|\]$/g, "").trim();
}

function readJson(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing benchmark source file: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

const crystalRaw = readJson(CRYSTAL_IN);
const xlangRaw = readJson(XLANG_IN);

const marmVersionStr = xlangRaw.versions?.marmennill ?? "0.21.0";
const verMatch = marmVersionStr.match(/^(\d+\.\d+\.\d+)(?:\+([0-9a-f]+))?/i);
const version = verMatch ? verMatch[1] : "0.21.0";
const commit = verMatch?.[2] ?? "";
const crystalVerMatch = String(crystalRaw.crystal ?? "").match(/Crystal\s+(\d+\.\d+\.\d+)/);
const crystalVersion = crystalVerMatch ? crystalVerMatch[1] : "";

let probesTotal = 0;
let steadyTotal = 0;
let dirtyTotal = 0;
let openingTotal = 0;

const crystalProjects = Object.entries(crystalRaw.projects).map(([projId, rawSessions]) => {
  const meta = PROJECT_META[projId] ?? { title: projId, loc: "", kind: "" };
  const first = rawSessions[0];
  const projSteady = first?.latency_ms?.steady?.total ?? 0;
  const projDirty = first?.latency_ms?.dirty?.total ?? 0;
  const projOpening = first?.latency_ms?.cold?.total ?? 0;
  steadyTotal += projSteady;
  dirtyTotal += projDirty;
  openingTotal += projOpening;
  probesTotal += projSteady + projDirty;

  const sessions = rawSessions.map((s) => {
    const cold = s.latency_ms?.cold ?? {};
    const steady = s.latency_ms?.steady ?? {};
    const dirty = s.latency_ms?.dirty ?? {};
    const rank = s.completion_ranking ?? null;
    const diag = s.diagnostics ?? null;
    const save = s.save_cycle && Object.keys(s.save_cycle).length > 0 ? s.save_cycle : null;

    return {
      label: s.label,
      server: s.server,
      version: shortReleaseVersion(CRYSTAL_SERVER_VERSIONS[s.server]?.(xlangRaw) ?? ""),
      mode: s.mode ?? null,
      isMarmennill: s.server === "marmennill",
      failure: s.failure ?? null,
      analysis_s: roundTo(s.analysis_s, 3),
      reopen_ms: roundTo(s.reopen_ms, 2),
      cold_under_200: cold.under_200 ?? 0,
      cold_hits: cold.hits ?? 0,
      cold_total: cold.total ?? 0,
      cold_p50: roundTo(cold.p50, 2),
      steady_under_200: steady.under_200 ?? 0,
      steady_hits: steady.hits ?? 0,
      steady_total: steady.total ?? 0,
      steady_p50: roundTo(steady.p50, 2),
      steady_p95: roundTo(steady.p95, 2),
      dirty_under_200: dirty.under_200 ?? 0,
      dirty_hits: dirty.hits ?? 0,
      dirty_total: dirty.total ?? 0,
      dirty_p50: roundTo(dirty.p50, 2),
      dirty_p95: roundTo(dirty.p95, 2),
      parent_mb: roundTo(s.parent_mb, 1),
      peak_tree_mb: roundTo(s.peak_tree_mb, 1),
      accuracy: s.accuracy ?? {},
      completion_ranking: rank
        ? {
            total: rank.total ?? 0,
            top1: rank.top1 ?? 0,
            top5: rank.top5 ?? 0,
            mrr: roundTo(rank.mrr, 3) ?? 0,
          }
        : null,
      diagnostics: diag
        ? {
            syntax_err_ms: roundTo(diag.syntax_err_ms, 2),
            syntax_clear_ms: roundTo(diag.syntax_clear_ms, 2),
            type_err_unsaved_ms: roundTo(diag.type_err_unsaved_ms, 2),
            type_err_save_ms: roundTo(diag.type_err_save_ms, 2),
            type_clear_ms: roundTo(diag.type_clear_ms, 2),
            clean_errors: diag.clean_errors ?? null,
          }
        : null,
      save_cycle: save
        ? {
            noop_save_recompiled: save.noop_save_recompiled ?? null,
            noop_save_ms: roundTo(save.noop_save_ms, 2),
            edit_save_recompiled: save.edit_save_recompiled ?? null,
            edit_save_ms: roundTo(save.edit_save_ms, 2),
          }
        : null,
    };
  });

  return {
    id: projId,
    title: meta.title,
    loc: meta.loc,
    kind: meta.kind,
    steady_total: projSteady,
    dirty_total: projDirty,
    opening_total: projOpening,
    sessions,
  };
});

const firstProjectSessions = Object.values(crystalRaw.projects)[0] ?? [];
const sessionByServer = new Map();
for (const s of firstProjectSessions) {
  if (!sessionByServer.has(s.server) || sessionByServer.get(s.server).mode === "lightweight") {
    sessionByServer.set(s.server, s);
  }
}

const crystalServerNames = [
  ...CRYSTAL_SERVER_ORDER.filter((srv) => srv in (crystalRaw.bytes ?? {})),
  ...Object.keys(crystalRaw.bytes ?? {}).filter((srv) => !CRYSTAL_SERVER_ORDER.includes(srv)),
];

const crystalCapabilities = crystalServerNames.map((srv) => {
  const sess = sessionByServer.get(srv);
  const hasRaw = Array.isArray(sess?.raw_providers);
  const providers = normalizeProviders(hasRaw ? sess.raw_providers : sess?.capabilities ?? []);
  const pendingProviders = hasRaw
    ? []
    : STANDARD_PROVIDERS.filter((key) => !LEGACY_CAPTURED_PROVIDERS.has(key));
  const versionFn = CRYSTAL_SERVER_VERSIONS[srv];
  const fullVer = versionFn ? versionFn(xlangRaw) : "";

  return {
    server: srv,
    fullServer: srv,
    language: "Crystal",
    version: fullVer,
    shortVersion: shortReleaseVersion(fullVer),
    isMarmennill: srv === "marmennill",
    binary_mb: roundTo((crystalRaw.bytes?.[srv] ?? 0) / 1e6, 1),
    complete: hasRaw,
    providers,
    pendingProviders,
  };
});

const crossLanguage = XLANG_META.map((meta) => {
  const proj = xlangRaw.projects?.[meta.id];
  if (!proj) throw new Error(`Missing cross-language project "${meta.id}"`);
  const cold = proj.cold;
  const warm = proj.warm;
  const totalChecks = Array.isArray(cold.probes) ? cold.probes.length : 30;
  const repoName = String(proj.project ?? "").split("/").pop() || meta.projectLabel;

  const rawVer = xlangRaw.versions?.[meta.versionKey] ?? "";
  const fullVer =
    meta.id === "typescript"
      ? `typescript-language-server ${xlangRaw.versions?.["typescript-language-server"] ?? ""}, TypeScript ${shortReleaseVersion(rawVer)}`
      : rawVer;

  return {
    id: meta.id,
    language: meta.language,
    server: meta.server,
    fullServer: meta.fullServer,
    version: shortReleaseVersion(rawVer),
    fullVersion: fullVer,
    repo: proj.project,
    sha: String(proj.sha ?? "").slice(0, 7),
    project: repoName,
    projectLabel: meta.projectLabel,
    isMarmennill: meta.isMarmennill,
    nonblank_loc: proj.nonblank,
    total_loc: proj.total,
    cold_first_ms: roundTo(cold.first_ms, 2),
    cold_analysis_s: roundTo(cold.analysis_ms / 1000, 3),
    warm_first_ms: roundTo(warm.first_ms, 2),
    warm_ready_ms: roundTo(warm.ready_ms, 2),
    steady_p50: roundTo(cold.latency_ms?.steady?.p50, 2),
    steady_p95: roundTo(cold.latency_ms?.steady?.p95, 2),
    dirty_p50: roundTo(cold.latency_ms?.dirty?.p50, 2),
    dirty_p95: roundTo(cold.latency_ms?.dirty?.p95, 2),
    parent_mb: roundTo(cold.parent_mb, 1),
    tree_mb: roundTo(cold.tree_mb, 1),
    peak_tree_mb: roundTo(cold.peak_tree_mb, 1),
    hits: cold.hits,
    total_checks: totalChecks,
  };
});

const capabilities = [
  { id: "crystal", server: "marmennill", fullServer: "marmennill", language: "Crystal", versionKey: "marmennill", bytesKey: "marmennill", isMarmennill: true },
  { id: "go", server: "gopls", fullServer: "gopls", language: "Go", versionKey: "gopls", bytesKey: "gopls", isMarmennill: false },
  { id: "rust", server: "rust-analyzer", fullServer: "rust-analyzer", language: "Rust", versionKey: "rust-analyzer", bytesKey: "rust-analyzer", isMarmennill: false },
  { id: "zig", server: "zls", fullServer: "zls", language: "Zig", versionKey: "zls", bytesKey: "zls", isMarmennill: false },
  { id: "typescript", server: "tsserver", fullServer: "typescript-language-server", language: "TypeScript", versionKey: "typescript", bytesKey: "typescript-language-server", isMarmennill: false },
  { id: "python", server: "pyright", fullServer: "pyright", language: "Python", versionKey: "pyright", bytesKey: "pyright", isMarmennill: false },
].map((spec) => {
  const proj = xlangRaw.projects?.[spec.id];
  const providers = normalizeProviders(proj?.cold?.providers ?? []);
  const rawBytes = xlangRaw.bytes?.[spec.bytesKey];
  const rawVer = xlangRaw.versions?.[spec.versionKey] ?? "";
  const fullVer =
    spec.id === "typescript"
      ? `typescript-language-server ${xlangRaw.versions?.["typescript-language-server"] ?? ""}, TypeScript ${shortReleaseVersion(rawVer)}`
      : rawVer;
  return {
    server: spec.server,
    fullServer: spec.fullServer,
    language: spec.language,
    version: fullVer,
    shortVersion: shortReleaseVersion(rawVer),
    isMarmennill: spec.isMarmennill,
    binary_mb: rawBytes != null ? roundTo(rawBytes / 1e6, 1) : null,
    complete: true,
    providers,
    pendingProviders: [],
  };
});

const cli = Object.entries(crystalRaw.cli ?? {}).map(([projId, row]) => {
  const hoverMs = roundTo(row.hover_ms, 2);
  const contextMs = roundTo(row.context_ms, 2);
  const ratio = hoverMs && contextMs ? roundTo(contextMs / hoverMs, 2) : null;
  return {
    project: projId,
    cursor: row.cursor,
    cache: row.cache ?? null,
    source: parseHoverSource(row.hover_source),
    hover_ms: hoverMs,
    context_ms: contextMs,
    ratio,
  };
});

const output = {
  meta: {
    version,
    commit,
    date: formatDate(xlangRaw.date),
    crystal: crystalVersion,
    seed: crystalRaw.seed,
    suite_version: crystalRaw.suite_version,
    probes_total: probesTotal,
    steady_total: steadyTotal,
    dirty_total: dirtyTotal,
    opening_total: openingTotal,
  },
  crystal: crystalProjects,
  crystalCapabilities,
  crossLanguage,
  capabilities,
  cli,
};

const serialized = `${JSON.stringify(output, null, 2)}\n`;
if (serialized.includes("\u00B7")) {
  throw new Error("Unexpected middle dot found in generated benchmarks.json");
}

fs.writeFileSync(OUT_PATH, serialized, "utf8");
console.log(
  `Synced ${path.relative(ROOT, OUT_PATH)} (${version}+${commit}, suite ${output.meta.suite_version}, ${probesTotal} probes, ${crystalProjects.length} Crystal projects, ${crossLanguage.length} cross-language workloads)`,
);
