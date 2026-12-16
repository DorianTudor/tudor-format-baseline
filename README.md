# Tudor format baseline

This repo holds the single Prettier setup shared by Tudor repositories, plus a reusable GitHub Actions workflow that checks a repository against it.

Current version: `v1.1.2` (Prettier `3.10.1`).

## What is in it

- `.prettierrc.json`: the full config. Every option is set explicitly, so a change to Prettier's defaults cannot reformat code silently.
- `.prettierignore`: the canonical block, between its markers. Each repository adds its own entries below the marker.
- `.gitattributes`: the canonical line-ending block.
- `.github/workflows/prettier-baseline.yml`: the reusable check, called with `mode: full` or `mode: docs-only`.
- `docs/decisions/`: one file per baseline version, giving the reasons and the audit numbers. These files are never edited after they are added.

## The check

The workflow fails if any of these is true:

- `.prettierrc.json` is not byte-identical to this repo's copy at the same tag.
- The marked block in `.prettierignore` or `.gitattributes` differs from this repo's copy.
- Any other Prettier config exists: `.prettierrc` in another format or folder, `prettier.config.*`, or a `"prettier"` key in a `package.json`.
- A tracked `package.json` cannot be read as a JSON object. A leading UTF-8 BOM is allowed. In `full` mode, an unreadable root `package.json` is reported this way, not as a version mismatch.
- In `full` mode, the root `package.json` does not pin `prettier` in `devDependencies` to exactly the baseline version.
- `prettier --check` fails.
  - `full` mode runs the baseline's Prettier version on the whole repository, without installing its dependencies, so private packages need no registry token.
  - `docs-only` mode runs the pinned Prettier on `**/*.{md,json,yml,yaml}`.

## Adopting it

1. Copy `.prettierrc.json`, and the marked blocks of `.prettierignore` and `.gitattributes`, from the tag you adopt.
2. In `full` mode:
   - Add `"prettier": "3.10.1"` to `devDependencies`. Use an exact version, with no `^` or `~`.
   - Add the scripts `"format": "prettier --write ."` and `"format:check": "prettier --check ."`.
   - If the repository uses ESLint, add `eslint-config-prettier`.
3. Add the caller workflow, `.github/workflows/prettier-baseline.yml`:

   ```yaml
   name: Prettier baseline
   on:
     # why: the pre-push hook checks formatting on every push; this run adds the baseline-file checks and catches commits that skipped the hook, before and at release.
     pull_request:
       branches: [main]
     push:
       branches: [main]
   jobs:
     prettier:
       uses: DorianTudor/tudor-format-baseline/.github/workflows/prettier-baseline.yml@v1.1.2
       with:
         mode: full # or docs-only
   ```

4. Run the Prettier check in the repository's pre-push hook (`.githooks/pre-push`, with `git config core.hooksPath .githooks`): `npm run format:check` in `full` mode, or `npx --yes prettier@3.10.1 --check --no-error-on-unmatched-pattern "**/*.{md,json,yml,yaml}"` in `docs-only` mode. The caller workflow runs only on pull requests into, and pushes to, `main`, so the hook is what checks every other push. The baseline-file checks run only in that workflow.
5. Renormalise line endings in their own commit: `git add --renormalize .`.
6. Format in their own commit, with only Prettier's output in it.
7. List the SHAs of the two bulk commits in `.git-blame-ignore-revs`.
8. Add the "Formatting" section from the next heading to the repository's README.

## README section for adopting repositories

```markdown
## Formatting

This repo uses the shared Tudor Prettier baseline (`DorianTudor/tudor-format-baseline`, version vX.Y.Z).

- Format: `npm run format`
- Check: `npm run format:check` (the pre-push hook runs it, and CI checks it again on pull requests into, and pushes to, `main`)
- Do not edit `.prettierrc.json`, the marked block in `.prettierignore` or `.gitattributes`, or the Prettier version. CI rejects changes to them on pull requests into `main`, and flags them on pushes to `main`.
- To change the baseline, open a PR on `tudor-format-baseline`, tag a new version, then bump the version in each repo.
- Repo-specific ignores go below the marker in `.prettierignore`.
```

## Working on this repo

- Develop on `staging`. `main` changes only through a pull request from `staging`.
- To release, push an annotated `vX.Y.Z` tag on a commit already on `origin/main`. The tag name must equal `BASELINE_VERSION` in that commit's workflow. The hook refuses any other tag, and refuses to delete or move a tag.
- Check: `npm run check`, which runs Prettier, confirms the versions agree and runs the package.json probe tests. The pre-push hook (`.githooks/pre-push`) runs it on the build PC, then runs the Claude push gate. Keep `git config core.hooksPath .githooks`.

## Changing the baseline

Changes go through a `staging` to `main` pull request on this repo. Each one:

1. Adds a new dated file in `docs/decisions/`, with a diff-size table across every adopting repository.
2. Updates `BASELINE_VERSION`, and `PRETTIER_VERSION` if it changes, in `.github/workflows/prettier-baseline.yml`. It also updates the current version in this README.
3. Is tagged with the new version once merged. The self-check fails if the tag and `BASELINE_VERSION` disagree.

Each repository then adopts the new version in its own pull request. That pull request moves its caller to the new tag, re-formats the code, and adds the formatting commit to `.git-blame-ignore-revs`.
