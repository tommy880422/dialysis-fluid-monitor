---
name: dialysis-monitor-pr
description: "Publish intended local changes directly to main in tommy880422/dialysis-fluid-monitor when explicitly invoked. Add check to preview the changes and see whether a pull request is required."
---

# Dialysis Monitor GitHub Publishing

Use the group checkout containing this skill. Verify its Git root and check that the fetch URL and sole push URL for `origin` both point to `tommy880422/dialysis-fluid-monitor` on GitHub. Accept equivalent HTTPS and SSH URLs. If the checkout or remote is different, report the mismatch and stop.

## Invoke

- `$dialysis-monitor-pr` or `$dialysis-monitor-pr push` publishes intended changes directly to `origin/main`. Either explicit invocation authorizes the normal push without an extra confirmation.
- `$dialysis-monitor-pr check` previews changes and checks whether GitHub requires a pull request (PR). Use check mode for automatic skill selection unless the user explicitly requests publishing. A quoted example, a question, or an instruction to avoid pushing does not authorize publishing.

## Check the current state

1. Read the group instructions. Inspect the current branch, upstream, working-tree status, staged and unstaged diffs, and relevant untracked files. Fetch `origin`, confirm that GitHub's default branch is `main`, and compare `HEAD` with `origin/main`. Treat unpublished commits and pending file edits separately. If the remote check fails, report local findings as unverified and pause publishing until the remote is verified.
2. When available, check applicable rules for `main`. Report a PR as required only when a verified rule requires it. If the rules are unavailable, report that limitation in check mode. A rejected push is authoritative for the current account.
3. In check mode, report what would be published, any missing prerequisites, and whether PR rules block direct publishing. End without staging, committing, merging, or pushing.

## Publish on main

1. Publish from local `main` only. Stop if the checkout is on another branch, in a merge or rebase, detached, or tracking an unexpected upstream. If local `main` is behind and has no unique commits, fast-forward it with `git merge --ff-only origin/main`. If local edits prevent that update or the histories have diverged, explain what needs reconciling and leave local changes intact.
2. If a verified rule requires a PR, report it and stop. If there are no intended working-tree changes or unpublished commits, report that GitHub is already up to date. Review the full content to be published, including existing local commits. Leave unrelated edits, credentials, and private data out. Use demo or fictional readings when testing. Keep real patient data outside the repository. Ask about the scope only when it is unclear which changes should be published. If pending files are in scope, run the relevant project checks, stage the intended paths or hunks, verify the staged diff, and commit with a descriptive message.
3. Verify the branch and commit range again, then run `git push origin HEAD:refs/heads/main`. Use a normal push. If GitHub rejects it because another student pushed first, fetch and report the divergence before retrying. If it rejects the push for a permission or rule, report the reason and keep the local commit. Never force-push, create a review branch, or open a PR as a fallback.
4. Verify that `origin/main` contains the published commit. Report the commit and link to the repository. Treat any website deployment as a separate status that requires verification.
