# Prettier baseline v1.1.2

Date: 2026-12-16. Requested by the repository owner (issue #4).

## Decision

- The reusable workflow and the self-check use `actions/checkout@v7` and `actions/setup-node@v7` instead of `@v4`.
- The reusable workflow reports a `package.json` it cannot read as a JSON object as unreadable, and accepts one with a leading UTF-8 BOM. Earlier versions gave a misleading error, or none, in these cases; commit `85a012b` has the details.
- `.prettierrc.json`, the marked blocks of `.prettierignore` and `.gitattributes`, and the Prettier version (3.10.1) are the same as in v1.1.1.
- A repository on v1.0.1 moves its caller to `@v1.1.2`, or to a later version if there is one, with the v1.1.0 `objectWrap` re-format.
- A repository on v1.1.x does not need to move. Until it does, its runs keep the Node 20 warning and the earlier `package.json` handling.

## Why

- The v4 actions declare Node 20, which GitHub has deprecated. GitHub forces them onto Node 24 and puts a warning on every run. The v7 actions declare Node 24.
- v7 matches the version tudor-it-help-api's deploy workflow already uses.

## Diff size

The config and the Prettier version are unchanged since v1.1.0. The figures follow from that; they were not measured by re-formatting each repository.

| Repositories (callers on `staging`, 2026-12-16)                                                                                                                                                                                       | On     | Lines re-formatted by moving to v1.1.2                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---------------------------------------------------------- |
| purchasing, Tudor-CRM, Tudor-CRM-Android, tudor-repo-watch, teams-notification-solution, tudor-design-system, tudor-prompt-deck, tudor-mail, ssh-testing-verifying-connection, claude-review-gate, office-dashboards, commit-fix-tree | v1.1.0 | 0                                                          |
| tudor-it-help-api, flip-book, pim-sandbox, tudor-pim, tudor-user-portal, tudor-hire                                                                                                                                                   | v1.0.1 | The v1.1.0 `objectWrap` re-format only (see that decision) |
