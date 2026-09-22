# code-complexity — documentation research

Reviewed 21 September 2026. Public GitHub source only.

## Revision and scope

- Commit: [`f1568fdef321aa6905423ffb4d3f38257472664c`](https://github.com/NickCirv/code-complexity/commit/f1568fdef321aa6905423ffb4d3f38257472664c).
- Tree: `ccce907560e3856767c35bec0f825f59ddb07f1c`; truncated: `false`.
- Capture: 6 of 6 eligible text files; all eligible text files.
- Method: package and entrypoint inspection, implementation-interface review, targeted behavior/limitation inspection, and test-source review. This is not an exhaustive correctness or security audit.
- Commands run against repository code: **none**. External services, deployment and npm publication were not verified.

## Claim and evidence map

| Documentation claim | Pinned evidence | Assessment |
| --- | --- | --- |
| Runtime, executable and development commands | [package.json](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/package.json) | Source declaration inspected; runtime unverified |
| Estimates code complexity from source text to highlight files worth reviewing. | [index.js](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/index.js) | Implementation interfaces inspected; behavior not executed |
| File discovery and exclusions; estimated complexity and nesting; function metrics; saved comparisons. | [index.js](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/index.js) | Source-backed scope, not a test result |
| Cyclomatic complexity, nesting and function lengths are text-based approximations, not language-parser results. History writing can create a local trend file. Scores do not establish maintainability by themselves. | [index.js](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/index.js) | Material limits documented; service compatibility remains open |
| Existing checks | [test/smoke.test.js](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/test/smoke.test.js) | Test source read; no passing-run claim |

## Documentation inventory and disposition

| Existing document | Decision |
| --- | --- |
| [README.md](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/README.md) | Rewritten with source-specific purpose, direct checkout setup, limitations and verification status. Old section fragments retained where practical. |

Added `docs/REFERENCE.md` for the observed implementation and command surface, and this research record. Protected license and attribution files remain in their original locations without edits. No source or product UI was changed.

## Quality dimensions

| Dimension | Status | Evidence / next step |
| --- | --- | --- |
| Pinned provenance | Verified | Captured commit, tree and per-file hashes recorded below |
| Interface documentation | Partially verified | Source inspection only; run clean-checkout quickstart |
| Runtime behavior | Unverified | No repository execution in this review |
| Test results | Unverified | Existing tests were not run |
| Deployment / package availability | Unverified | No remote publish or live-service check |
| Visual / link checks | Unverified | Portfolio renderer and independent QA are separate from this authoring step |

## Unresolved issues

Cyclomatic complexity, nesting and function lengths are text-based approximations, not language-parser results. History writing can create a local trend file. Scores do not establish maintainability by themselves.

## Captured source inventory

This lists captured provenance, not a claim that every line received a full audit. Binary/generated/excluded files are outside the eligible text capture.

| File | SHA-256 | Bytes |
| --- | --- | --- |
| [LICENSE](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/LICENSE) | `8edf13ba2a2e443fa49e42493414f6952a4a14b6c407983a7c95162ab37f6265` | 1065 |
| [README.md](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/README.md) | `3f9e72cb3ef2bdeaa62fe0a0e3ac77a1fb15308e75f71598c9c55ba7e1a3d934` | 2096 |
| [package.json](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/package.json) | `4b6b933ed768ee7e3807f9b93628315fae5ff9fe07cc7ddaa9f830c492c636e9` | 900 |
| [.github/workflows/ci.yml](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/.github/workflows/ci.yml) | `e818f4e6bd805f798665dbbf04964d02f12fc59dd7f18903ad63d26d374ae3f0` | 380 |
| [index.js](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/index.js) | `1ea107ce870751800542b087e590ccd0013eff24c16cc809172753cd4981aff6` | 15966 |
| [test/smoke.test.js](https://github.com/NickCirv/code-complexity/blob/f1568fdef321aa6905423ffb4d3f38257472664c/test/smoke.test.js) | `1a21876fce1d7148992311342c9114e36a5249adac865ad0988db7d997043aba` | 334 |
