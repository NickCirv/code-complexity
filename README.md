<div align="center">

# code-complexity

**Instantly spot your most complex files — cyclomatic complexity, nesting depth, and function length. Zero dependencies.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?labelColor=0B0A09)](LICENSE)
[![dependencies](https://img.shields.io/badge/dependencies-zero-blue?labelColor=0B0A09)](package.json)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen?labelColor=0B0A09)](https://nodejs.org)

</div>

## Install

```bash
# Run without installing
npx github:NickCirv/code-complexity [path] [options]

# Or install globally
npm install -g github:NickCirv/code-complexity
```

## Usage

```bash
# Analyze current directory (alias: ccx)
ccx

# Analyze a specific folder, show top 20, JSON output
ccx src/ --top 20 --format json

# Only flag high-complexity files (CI-friendly)
ccx --threshold 15
```

| Flag | Description |
|---|---|
| `--top <n>` | Show top N files (default: 10) |
| `--metric <name>` | Rank by: `complexity` \| `nesting` \| `length` \| `all` (default: `complexity`) |
| `--format <fmt>` | Output: `table` \| `json` (default: `table`) |
| `--threshold <n>` | Only show files with complexity above N |
| `--files <globs>` | Comma-separated filename filters (e.g. `**/*.ts`) |
| `--ignore <dirs>` | Dirs to skip (default: `node_modules,dist,coverage,.git,build,out,.next,.nuxt`) |

## What it does

Scans `.js`, `.ts`, `.jsx`, `.tsx`, `.mjs`, `.cjs` files and reports cyclomatic complexity (every `if`, `for`, `&&`, `?.` etc. adds +1), maximum nesting depth, and longest function length. It uses a fast regex-based tokenizer — no AST, no Babel, no dependencies — so it runs in seconds even on large codebases.

After each run a `.ccx-history.json` file is written so subsequent runs can show whether complexity has improved or worsened. Add it to `.gitignore` or commit it to track trends over time.

Grades: **A** 1–5 · **B** 6–10 · **C** 11–15 · **D** 16–20 · **F** 21+

---

<sub>Zero dependencies · Node ≥18 · MIT · by <a href="https://github.com/NickCirv">NickCirv</a></sub>
