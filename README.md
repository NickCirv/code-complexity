![Nicholas Ashkar — code-complexity](assets/nicholas-ashkar/banner.png)

# code-complexity

Estimates code complexity from source text to highlight files worth reviewing.



<a id="usage"></a>

<a id="analyze-current-directory-alias-ccx"></a>

## What it does

- File discovery and exclusions.
- Estimated complexity and nesting.
- Function metrics.
- Saved comparisons.




<a id="install"></a>

<a id="run-without-installing"></a>

<a id="or-install-globally"></a>

## Quickstart

Prerequisites: Node.js `>=20` and npm. The checkout below pins the source used for this documentation.

```sh
git clone https://github.com/NickCirv/code-complexity.git
cd code-complexity
git checkout f1568fdef321aa6905423ffb4d3f38257472664c
node index.js .
```

**Expected behavior (illustrative, not captured):** Prints file-level estimates for the current directory.

Examples are source-inspected, **not runtime-tested**. See the research record for verification gaps.

## Boundaries and data

Cyclomatic complexity, nesting and function lengths are text-based approximations, not language-parser results. History writing can create a local trend file. Scores do not establish maintainability by themselves.



<a id="analyze-a-specific-folder-show-top-20-json-output"></a>

<a id="only-flag-high-complexity-files-ci-friendly"></a>

## Development

The manifest defines `npm test` as:

```sh
node --test
```

The captured suite is a smoke check, not end-to-end behavior coverage. Examples include “entry is valid JavaScript”. Tests were not run for this documentation revision.

See [implementation and command reference](docs/REFERENCE.md) for the package scripts and inspected interfaces, and [research record](docs/RESEARCH.md) for the pinned source, document decisions and unresolved checks.

## License and contact

See [LICENSE](LICENSE) for the original terms and attribution. Legal text is unchanged.

[Nicholas Ashkar](https://nicholashkar.com/) · [Discuss a project](https://nicholashkar.com/#oxblood-contact)
