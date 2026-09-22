# code-complexity — implementation reference

Source revision: `f1568fdef321aa6905423ffb4d3f38257472664c`. This reference records source declarations; it is not a transcript of a successful run.

## Entrypoint and runtime

[package.json](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/package.json) declares `index.js`. Node.js `>=20` and npm.

Executable mapping: `code-complexity` → `./index.js`, `ccx` → `./index.js`.

## Supported workflow

File discovery and exclusions; estimated complexity and nesting; function metrics; saved comparisons.

Cyclomatic complexity, nesting and function lengths are text-based approximations, not language-parser results. History writing can create a local trend file. Scores do not establish maintainability by themselves.

## Command reference

The commands below use the installed executable name. From the pinned checkout, replace it with the `node` entrypoint shown above. Options and command branches were cross-checked against captured source; examples are not execution transcripts.

| Flag | Description |
|---|---|
| `--top <n>` | Show top N files (default: 10) |
| `--metric <name>` | Rank by: `complexity` \| `nesting` \| `length` \| `all` (default: `complexity`) |
| `--format <fmt>` | Output: `table` \| `json` (default: `table`) |
| `--threshold <n>` | Only show files with complexity above N |
| `--files <globs>` | Comma-separated filename filters (e.g. `**/*.ts`) |
| `--ignore <dirs>` | Dirs to skip (default: `node_modules,dist,coverage,.git,build,out,.next,.nuxt`) |

## Package scripts

| Script | Exact command |
| --- | --- |
| `test` | `node --test` |

## Implementation sources

[index.js](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/index.js).

## Verification boundary

No repository code, tests, network operation, hook installer or migration was executed for this review. Source inspection supports the documented interface; runtime correctness and external-service compatibility remain unverified.
