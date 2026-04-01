![Banner](banner.svg)

# code-complexity

> Find your most complex files. Cyclomatic complexity, nesting, function length. Zero deps.

[![npm version](https://img.shields.io/npm/v/code-complexity)](https://www.npmjs.com/package/code-complexity)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org)
[![Zero dependencies](https://img.shields.io/badge/dependencies-zero-blue)](https://github.com/NickCirv/code-complexity)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Install

```bash
# Run without installing
npx code-complexity [path] [options]

# Install globally
npm install -g code-complexity
```

## Quick Start

```bash
# Analyze current directory
ccx

# Analyze a specific folder
ccx src/

# Top 20 worst offenders
ccx --top 20

# JSON output for CI pipelines
ccx --format json

# Only show high-complexity files
ccx --threshold 15
```

## Demo

```
code-complexity analyzing src/…

File                        Complexity  Nesting  Max Fn  Lines  Funcs  Grade  Trend
──────────────────────────────────────────────────────────────────────────────────────
src/parser.js               47          8        120     890    12     F       ▲3
src/bundler.ts              31          6        98      640    9      F      new
src/transform/index.js      22          5        75      510    7      F       ▼2
src/resolver.js             18          4        60      380    6      D       —
src/utils/helpers.ts        12          3        45      220    8      C      new
src/config.js               8           2        30      180    5      B       ▼1
src/logger.ts               4           2        18      90     4      A      new
──────────────────────────────────────────────────────────────────────────────────────
7 files  ·  avg complexity 20.3  ·  A:1 B:1  C:1  D:1 F:3
```

## Metrics Explained

| Metric | What it measures | High = |
|---|---|---|
| **Complexity** | Cyclomatic complexity — decision point count | Hard to test, risky to change |
| **Nesting** | Deepest level of `{}` nesting | Spaghetti logic |
| **Max Fn** | Lines in longest function/method | Single responsibility violation |
| **Lines** | Non-blank, non-comment lines | File doing too much |
| **Funcs** | Number of functions/methods/arrows | Over-engineered |

### Cyclomatic Complexity Counts

Every `if`, `else if`, `for`, `while`, `do-while`, `switch case`, `catch`, `&&`, `||`, ternary `?:`, `?.`, `??` adds +1 to complexity. Base score is 1.

### Grade Scale

| Grade | Complexity | Meaning |
|---|---|---|
| **A** | 1–5 | Simple, easy to test |
| **B** | 6–10 | Manageable |
| **C** | 11–15 | Consider refactoring |
| **D** | 16–20 | Risky, hard to maintain |
| **F** | 21+ | Refactor now |

## Options

```
ccx [path] [options]

Options:
  --top <n>          Show top N files (default: 10)
  --metric <name>    Rank by: complexity | nesting | length | all (default: complexity)
  --format <fmt>     Output format: table | json (default: table)
  --threshold <n>    Only show files with complexity above N
  --files <globs>    Comma-separated glob filters (e.g. "**/*.js,**/*.ts")
  --ignore <dirs>    Comma-separated dirs to skip
                     (default: node_modules,dist,coverage,.git,build,out,.next,.nuxt)
  -h, --help         Show help
  -v, --version      Show version
```

## Supported File Types

`.js` `.ts` `.jsx` `.tsx` `.mjs` `.cjs`

## Trend Tracking

After each run, `code-complexity` writes a `.ccx-history.json` file in your project root. On subsequent runs, it shows whether complexity has improved (`▼`) or worsened (`▲`) since last time.

Add `.ccx-history.json` to your `.gitignore` or commit it to track trends over time.

## CI Integration

```bash
# Fail build if any file is D or F (complexity > 15)
ccx --format json --threshold 15 | node -e "
  const data = JSON.parse(require('fs').readFileSync('/dev/stdin','utf8'));
  if (data.length > 0) {
    console.error(\`\${data.length} files exceed complexity threshold\`);
    process.exit(1);
  }
"
```

## JSON Output

```json
[
  {
    "file": "src/parser.js",
    "complexity": 47,
    "nesting": 8,
    "maxFunctionLength": 120,
    "lines": 890,
    "functions": 12,
    "grade": "F"
  }
]
```

## How It Works

No AST, no babel, no dependencies. Uses a regex-based tokenizer that:
1. Strips string literals and comments to avoid false positives
2. Counts decision-point keywords for cyclomatic complexity
3. Tracks brace depth for nesting measurement
4. Identifies function boundaries for length measurement

This makes it fast enough to analyze thousands of files in seconds, and safe to run on any machine with Node.js 18+.

---

Built with Node.js · Zero dependencies · MIT License
