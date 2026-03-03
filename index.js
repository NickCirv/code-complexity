#!/usr/bin/env node
// code-complexity — zero deps, Node 18+, ES modules
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from 'fs';
import { join, relative, extname, basename } from 'path';

// ─── ANSI ────────────────────────────────────────────────────────────────────
const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
};

const noColor = process.env.NO_COLOR || !process.stdout.isTTY;
const c = (code, text) => noColor ? text : `${code}${text}${C.reset}`;

// ─── ARGS ────────────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const args = { path: '.', top: 10, metric: 'complexity', format: 'table', threshold: 0, files: null, ignore: 'node_modules,dist,coverage,.git,build,out,.next,.nuxt' };
  const positional = [];

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--top' || arg === '-t')       { args.top = parseInt(argv[++i], 10) || 10; }
    else if (arg === '--metric' || arg === '-m'){ args.metric = argv[++i] || 'complexity'; }
    else if (arg === '--format' || arg === '-f'){ args.format = argv[++i] || 'table'; }
    else if (arg === '--threshold')             { args.threshold = parseInt(argv[++i], 10) || 0; }
    else if (arg === '--files')                 { args.files = argv[++i]; }
    else if (arg === '--ignore')                { args.ignore = argv[++i]; }
    else if (arg === '--help' || arg === '-h')  { printHelp(); process.exit(0); }
    else if (arg === '--version' || arg === '-v'){ console.log('1.0.0'); process.exit(0); }
    else if (!arg.startsWith('-'))              { positional.push(arg); }
  }

  if (positional.length > 0) args.path = positional[0];
  args.ignoreDirs = new Set(args.ignore.split(',').map(s => s.trim()).filter(Boolean));
  args.filePatterns = args.files ? args.files.split(',').map(s => s.trim()).filter(Boolean) : null;
  return args;
}

function printHelp() {
  console.log(`
${c(C.bold + C.cyan, 'code-complexity')} — Find your most complex files. Zero deps.

${c(C.bold, 'USAGE')}
  ccx [path] [options]

${c(C.bold, 'OPTIONS')}
  --top <n>          Show top N files (default: 10)
  --metric <name>    Rank by: complexity | nesting | length | all (default: complexity)
  --format <fmt>     Output: table | json (default: table)
  --threshold <n>    Only show files with complexity above N
  --files <globs>    Comma-separated glob-style filename filters (e.g. "**/*.js,**/*.ts")
  --ignore <dirs>    Comma-separated dirs to skip (default: node_modules,dist,coverage,.git)
  -h, --help         Show this help
  -v, --version      Show version

${c(C.bold, 'EXAMPLES')}
  ccx                          Analyze current directory
  ccx src/                     Analyze src/
  ccx --top 20                 Show top 20 files
  ccx --metric nesting         Rank by nesting depth
  ccx --format json            JSON output
  ccx --threshold 15           Only show high-complexity files
  ccx --files "**/*.ts"        Only TypeScript files

${c(C.bold, 'GRADES')}
  ${c(C.green, 'A')} 1–5   ${c(C.green, 'B')} 6–10   ${c(C.yellow, 'C')} 11–15   ${c(C.red, 'D')} 16–20   ${c(C.red, 'F')} 21+
`);
}

// ─── FILE DISCOVERY ──────────────────────────────────────────────────────────
const SUPPORTED_EXTS = new Set(['.js', '.ts', '.jsx', '.tsx', '.mjs', '.cjs']);

function matchesPattern(filepath, patterns) {
  if (!patterns) return true;
  const name = basename(filepath);
  const full = filepath;
  return patterns.some(pat => {
    // Simple glob: strip **/ prefix and match by extension or exact name
    const clean = pat.replace(/^\*\*\//, '');
    if (clean.startsWith('*.')) {
      const ext = clean.slice(1); // e.g. ".ts"
      return full.endsWith(ext);
    }
    return name === clean || full.includes(clean.replace(/\*/g, ''));
  });
}

function collectFiles(dir, args, results = []) {
  let entries;
  try { entries = readdirSync(dir); } catch { return results; }

  for (const entry of entries) {
    if (entry.startsWith('.') && entry !== '.') {
      // Allow traversal of non-hidden dirs; skip hidden files/dirs (except if explicitly included)
      // Only skip hidden dirs; let explicit path patterns pass
      if (args.ignoreDirs.has(entry)) continue;
      if (entry !== '.') continue; // skip hidden files by default
    }
    const full = join(dir, entry);
    let stat;
    try { stat = statSync(full); } catch { continue; }

    if (stat.isDirectory()) {
      if (args.ignoreDirs.has(entry)) continue;
      collectFiles(full, args, results);
    } else if (stat.isFile()) {
      const ext = extname(entry).toLowerCase();
      if (!SUPPORTED_EXTS.has(ext)) continue;
      if (!matchesPattern(full, args.filePatterns)) continue;
      results.push(full);
    }
  }
  return results;
}

// ─── METRICS ENGINE ──────────────────────────────────────────────────────────

// Strip string literals to avoid false positives inside strings
function stripStrings(code) {
  // Replace template literals, double-quoted, single-quoted strings with placeholders
  return code
    .replace(/`[^`]*`/g, '""')           // template literals (simplified)
    .replace(/"(?:[^"\\]|\\.)*"/g, '""') // double-quoted
    .replace(/'(?:[^'\\]|\\.)*'/g, "''") // single-quoted
    .replace(/\/\/[^\n]*/g, '')          // line comments
    .replace(/\/\*[\s\S]*?\*\//g, '');   // block comments
}

function measureCyclomaticComplexity(code) {
  const stripped = stripStrings(code);
  const decisionPoints = [
    /\bif\s*\(/g,
    /\belse\s+if\s*\(/g,
    /\bfor\s*\(/g,
    /\bwhile\s*\(/g,
    /\bdo\s*\{/g,
    /\bcase\s+[^:]+:/g,
    /\bcatch\s*\(/g,
    /&&/g,
    /\|\|/g,
    /\?\s*[^:]/g,    // ternary
    /\?\./g,         // optional chaining (minor branch)
    /\?\?/g,         // nullish coalescing
  ];

  let complexity = 1; // base complexity
  for (const pattern of decisionPoints) {
    const matches = stripped.match(pattern);
    if (matches) complexity += matches.length;
  }
  return complexity;
}

function measureMaxNesting(code) {
  const stripped = stripStrings(code);
  let maxDepth = 0;
  let depth = 0;
  for (const ch of stripped) {
    if (ch === '{') {
      depth++;
      if (depth > maxDepth) maxDepth = depth;
    } else if (ch === '}') {
      depth = Math.max(0, depth - 1);
    }
  }
  return maxDepth;
}

function measureFunctionMetrics(code) {
  const lines = code.split('\n');
  const funcStartPattern = /(?:function\s+\w*\s*\(|(?:const|let|var)\s+\w+\s*=\s*(?:async\s+)?(?:\([^)]*\)|\w+)\s*=>|\b(?:async\s+)?(?:get|set|static|public|private|protected)?\s*\w+\s*\([^)]*\)\s*\{)/;
  const arrowPattern = /(?:const|let|var)\s+\w+\s*=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*=>/;
  const methodPattern = /^\s*(?:async\s+)?(?:static\s+)?(?:get\s+|set\s+)?\w+\s*\([^)]*\)\s*\{/;
  const funcKeyword = /\bfunction[\s*]+\w*\s*\(/;

  let funcCount = 0;
  let maxFuncLen = 0;
  let currentFuncStart = -1;
  let braceDepth = 0;
  let inFunc = false;
  let funcBraceStart = 0;

  // Count function declarations using patterns
  const stripped = stripStrings(code);
  const funcMatches = [
    ...(stripped.match(/\bfunction\s*\*?\s*\w*\s*\(/g) || []),
    ...(stripped.match(/=>\s*\{/g) || []),
    ...(stripped.match(/(?:^|\n)\s*(?:async\s+)?(?:static\s+)?(?:get\s+|set\s+)?\w+\s*\([^)]*\)\s*\{/gm) || []),
  ];

  // Deduplicate overlapping matches approximately
  funcCount = Math.max(1, funcMatches.length);

  // Measure max function length by tracking brace pairs
  let inFuncBody = false;
  let funcDepth = 0;
  let funcLineStart = 0;
  let maxLen = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isFuncStart = funcKeyword.test(line) || arrowPattern.test(line) || methodPattern.test(line);

    for (const ch of line) {
      if (ch === '{') {
        braceDepth++;
        if (isFuncStart && !inFuncBody) {
          inFuncBody = true;
          funcDepth = braceDepth;
          funcLineStart = i;
        }
      } else if (ch === '}') {
        braceDepth = Math.max(0, braceDepth - 1);
        if (inFuncBody && braceDepth < funcDepth) {
          inFuncBody = false;
          const len = i - funcLineStart;
          if (len > maxLen) maxLen = len;
        }
      }
    }
  }

  return { funcCount, maxFuncLen: maxLen || lines.length };
}

function countEffectiveLines(code) {
  return code
    .split('\n')
    .filter(line => {
      const t = line.trim();
      return t.length > 0 && !t.startsWith('//') && !t.startsWith('*') && !t.startsWith('/*') && !t.startsWith('*/');
    }).length;
}

function analyzeFile(filepath) {
  let raw;
  try { raw = readFileSync(filepath, 'utf8'); } catch { return null; }

  const complexity = measureCyclomaticComplexity(raw);
  const nesting = measureMaxNesting(raw);
  const { funcCount, maxFuncLen } = measureFunctionMetrics(raw);
  const lines = countEffectiveLines(raw);

  return { filepath, complexity, nesting, maxFuncLen, lines, funcCount };
}

// ─── GRADING ─────────────────────────────────────────────────────────────────
function grade(complexity) {
  if (complexity <= 5)  return { letter: 'A', color: C.green };
  if (complexity <= 10) return { letter: 'B', color: C.green };
  if (complexity <= 15) return { letter: 'C', color: C.yellow };
  if (complexity <= 20) return { letter: 'D', color: C.red };
  return { letter: 'F', color: C.red };
}

// ─── HISTORY / TREND ─────────────────────────────────────────────────────────
const HISTORY_FILE = '.ccx-history.json';

function loadHistory(rootDir) {
  const hPath = join(rootDir, HISTORY_FILE);
  if (!existsSync(hPath)) return {};
  try { return JSON.parse(readFileSync(hPath, 'utf8')); } catch { return {}; }
}

function saveHistory(rootDir, results) {
  const hPath = join(rootDir, HISTORY_FILE);
  const data = {};
  for (const r of results) {
    data[r.filepath] = { complexity: r.complexity, nesting: r.nesting, maxFuncLen: r.maxFuncLen, lines: r.lines };
  }
  try { writeFileSync(hPath, JSON.stringify(data, null, 2)); } catch { /* ignore */ }
}

function trend(current, prev) {
  if (prev === undefined) return '';
  const delta = current - prev;
  if (delta === 0) return c(C.gray, '  —');
  if (delta > 0)  return c(C.red, ` ▲${delta}`);
  return c(C.green, ` ▼${Math.abs(delta)}`);
}

// ─── OUTPUT ──────────────────────────────────────────────────────────────────
function pad(str, len) {
  const visible = str.replace(/\x1b\[[0-9;]*m/g, '');
  return str + ' '.repeat(Math.max(0, len - visible.length));
}

function rpad(str, len) {
  const visible = str.replace(/\x1b\[[0-9;]*m/g, '');
  return ' '.repeat(Math.max(0, len - visible.length)) + str;
}

function printTable(results, rootDir, history, metric) {
  const sorted = [...results].sort((a, b) => {
    if (metric === 'nesting') return b.nesting - a.nesting;
    if (metric === 'length')  return b.maxFuncLen - a.maxFuncLen;
    return b.complexity - a.complexity;
  });

  const maxPathLen = Math.min(50, Math.max(20, ...sorted.map(r => relative(rootDir, r.filepath).length)));

  const header = [
    pad(c(C.bold, 'File'), maxPathLen + 10),
    rpad(c(C.bold, 'Complexity'), 12),
    rpad(c(C.bold, 'Nesting'), 9),
    rpad(c(C.bold, 'Max Fn'), 8),
    rpad(c(C.bold, 'Lines'), 7),
    rpad(c(C.bold, 'Funcs'), 7),
    pad(c(C.bold, 'Grade'), 7),
    c(C.bold, 'Trend'),
  ].join('  ');

  const divider = c(C.gray, '─'.repeat(Math.min(process.stdout.columns || 120, 110)));

  console.log();
  console.log(header);
  console.log(divider);

  for (const r of sorted) {
    const rel = relative(rootDir, r.filepath);
    const g = grade(r.complexity);
    const gradeStr = c(C.bold + g.color, g.letter);
    const hist = history[r.filepath];
    const trendStr = hist ? trend(r.complexity, hist.complexity) : c(C.gray, ' new');

    const row = [
      pad(rel.length > maxPathLen ? '…' + rel.slice(-(maxPathLen - 1)) : rel, maxPathLen),
      rpad(c(g.color, String(r.complexity)), 12),
      rpad(String(r.nesting), 9),
      rpad(String(r.maxFuncLen), 8),
      rpad(String(r.lines), 7),
      rpad(String(r.funcCount), 7),
      pad(gradeStr, 7),
      trendStr,
    ].join('  ');

    console.log(row);
  }

  console.log(divider);

  // Summary
  const gradeMap = { A: 0, B: 0, C: 0, D: 0, F: 0 };
  for (const r of sorted) gradeMap[grade(r.complexity).letter]++;
  const total = sorted.length;
  const avgComplexity = (sorted.reduce((s, r) => s + r.complexity, 0) / (total || 1)).toFixed(1);

  console.log();
  console.log(
    `${c(C.bold, `${total} files`)}  ·  avg complexity ${c(C.bold, avgComplexity)}  ·  ` +
    `${c(C.green, `A:${gradeMap.A} B:${gradeMap.B}`)}  ${c(C.yellow, `C:${gradeMap.C}`)}  ${c(C.red, `D:${gradeMap.D} F:${gradeMap.F}`)}`
  );
  console.log();
}

function printJson(results, rootDir) {
  const out = results.map(r => ({
    file: relative(rootDir, r.filepath),
    complexity: r.complexity,
    nesting: r.nesting,
    maxFunctionLength: r.maxFuncLen,
    lines: r.lines,
    functions: r.funcCount,
    grade: grade(r.complexity).letter,
  }));
  console.log(JSON.stringify(out, null, 2));
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
async function main() {
  const args = parseArgs(process.argv);

  // Resolve target path
  const targetPath = args.path.startsWith('/')
    ? args.path.replace(/\/$/, '')
    : join(process.cwd(), args.path).replace(/\/$/, '') || process.cwd();

  let stat;
  try { stat = statSync(targetPath); } catch {
    console.error(`Error: path not found: ${args.path}`);
    process.exit(1);
  }

  const rootDir = stat.isDirectory() ? targetPath : process.cwd();

  if (args.format === 'table') {
    process.stdout.write(c(C.cyan + C.bold, `code-complexity`) + c(C.gray, ` analyzing ${args.path}…\n`));
  }

  // Collect files
  const files = stat.isDirectory()
    ? collectFiles(targetPath, args)
    : [targetPath];

  if (files.length === 0) {
    console.log('No supported files found.');
    process.exit(0);
  }

  // Analyze
  const results = files
    .map(f => analyzeFile(f))
    .filter(Boolean)
    .filter(r => r.complexity > args.threshold);

  if (results.length === 0) {
    console.log(`No files found above threshold ${args.threshold}.`);
    process.exit(0);
  }

  // Sort and limit
  const sortKey = args.metric === 'nesting' ? 'nesting' : args.metric === 'length' ? 'maxFuncLen' : 'complexity';
  results.sort((a, b) => b[sortKey] - a[sortKey]);
  const top = results.slice(0, args.top);

  // History
  const history = loadHistory(rootDir);
  saveHistory(rootDir, results);

  // Output
  if (args.format === 'json') {
    printJson(top, rootDir);
  } else {
    printTable(top, rootDir, history, args.metric);
  }
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
