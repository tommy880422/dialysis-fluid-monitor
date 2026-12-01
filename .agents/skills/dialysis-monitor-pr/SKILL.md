---
name: dialysis-monitor-pr
description: "Check whether changes in tommy880422/dialysis-fluid-monitor need a GitHub pull request. Use for this group's PR status or to publish its changes when the user explicitly requests push."
---

# Dialysis Monitor Pull Requests

Use the checkout containing this skill, `dialysis-monitor`, and its `origin` on GitHub at `tommy880422/dialysis-fluid-monitor`. Resolve the checkout from the skill path and use it as the working directory for Git commands. Verify the Git top-level directory and both `git remote get-url origin` and `git remote get-url --push --all origin` before proceeding. Accept the equivalent GitHub HTTPS and SSH URLs for this repository. Stop if the checkout or destination differs, or if the push remote has multiple destinations.

## Invoke

- `$dialysis-monitor-pr` checks whether a pull request (PR) is needed.
- `$dialysis-monitor-pr push` checks the PR status and publishes the intended changes to a review branch. An unambiguous request to push in the current message also activates this mode. Quoted examples, questions about pushing, and requests such as “do not push” leave it in check mode.

## Check PR status

1. Read the checkout instructions. Inspect `git status --short --branch`, the current branch and upstream, and the staged, unstaged, and relevant untracked changes. Refresh `origin` with `git fetch origin` and resolve its default branch from GitHub or `git ls-remote --symref origin HEAD`. This refreshes Git's information about the remote without changing checked-out files. If the refresh fails, label any cached comparison as local and unverified.
2. Compare the current branch's changes with the remote default branch and check whether the current branch is ahead of, behind, or diverged from its matching branch on `origin`. Consider pending working-tree changes separately from commits. If the current branch is a review branch, use its existing PR's base when a matching open PR is found.
3. When GitHub access is available, use `gh pr list --repo tommy880422/dialysis-fluid-monitor --state open --head <branch> --json number,url,headRefName,headRepositoryOwner,baseRefName,isDraft` or the equivalent GitHub query. Verify that the PR comes from this repository and branch. Use the selected base if there are several matches and report ambiguity if it cannot be resolved. For a claim that a PR is required by GitHub, verify applicable protection or rules for the base. Lack of access to those rules leaves the requirement unknown.
4. Report one of **No PR needed** when there are no changes to submit, **Existing PR** with its link and any unpublished changes, **New PR recommended** for changes awaiting review, or **PR required** if a verified rule requires it. If GitHub status is unavailable, mark it as unverified and give the local assessment. Include the current branch, base, and whether changes still need a commit or push. End check mode here without staging, committing, pushing, or creating a PR.

## Publish when asked to push

1. Complete the status check first. Confirm the intended commit range and review pending files and diffs. Include local code changes clearly covered by the request. Leave unrelated changes, credentials, and private data out. Keep real patient data out of commits. Use fictional sample readings when checking prototype changes. Ask if the intended scope is ambiguous, including when existing commits or staged changes mix intended and unrelated work. Run the relevant project checks. If there is nothing to publish, report that and stop.
2. If the current branch is `main` or the remote default branch, create and switch to a uniquely named review branch before committing or pushing. Start from the current HEAD so any intended, unpushed commits are preserved. If already on a review branch, reuse it when it matches the intended work. Stop for an unresolved merge or rebase, detached HEAD, unexpected upstream, or a matching remote review branch with commits missing locally. If the default branch could not be verified, stop before publishing.
3. Stage explicit paths or hunks, check the staged diff, and commit with a descriptive message if needed. Push only this branch with `git push origin HEAD:refs/heads/<review-branch>`, adding `--set-upstream` when the branch has no upstream. Use a regular fast-forward push. If Git rejects it, inspect the reason and stop if resolution would require rewriting history or combining someone else's commits. Never push to `main` or the remote default branch.
4. Verify the branch on `origin` points to the pushed commit. Report the branch, commit, and updated PR status. If a PR exists, give its link. Otherwise, when the comparison has changes, provide the GitHub comparison link and the checked base. Creating a PR requires its own explicit request.
