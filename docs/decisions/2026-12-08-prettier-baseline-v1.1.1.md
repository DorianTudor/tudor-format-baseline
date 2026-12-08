# Prettier baseline v1.1.1

Date: 2026-12-08. Approved by the repository owner.

## Decision

- The reusable workflow (`.github/workflows/prettier-baseline.yml`) runs on Node 26 instead of Node 22.
- `.prettierrc.json`, the marked blocks of `.prettierignore` and `.gitattributes`, and the Prettier version (3.10.1) are the same as in v1.1.0.
- The README's caller template runs the workflow only on pull requests into `main` and pushes to `main`. A new adoption step requires the Prettier check in the repository's pre-push hook, which checks every other push.
- Each adopting repository moves its caller to `@v1.1.1` in its own pull request. A repository on v1.1.0 needs no re-format and no `.git-blame-ignore-revs` entry.
- A repository that stays on `@v1.1.0` or `@v1.0.1` keeps passing; nothing breaks until it moves.

## Why

- Node 26 is Active LTS and Node 24 is in maintenance. Every Tudor repository now pins Node 26.14 or later within 26.x (claude-review-gate decision `2026-12-07-node-26`), so the shared check runs on the same Node as the repositories it checks.
- The check runs on `main` only because the pre-push hook already checks formatting on every push. The workflow adds the baseline-file checks and catches commits that skipped the hook.

## Diff size

The config and the Prettier version are unchanged, so moving from v1.1.0 to v1.1.1 changes no formatted output. This follows from the unchanged files; it was not measured by re-formatting each repository.

Callers on each repository's development branch, 2026-12-08:

- On v1.1.0, 0 lines change: purchasing, Tudor-CRM, Tudor-CRM-Android, tudor-repo-watch, teams-notification-solution, tudor-design-system, tudor-prompt-deck, tudor-mail, ssh-testing-verifying-connection, claude-review-gate, office-dashboards, commit-fix-tree.
- On v1.0.1, only the v1.1.0 `objectWrap` re-format (see the v1.1.0 decision): tudor-it-help-api, flip-book, pim-sandbox, tudor-pim, tudor-user-portal, tudor-hire.
