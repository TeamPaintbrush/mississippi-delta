#!/usr/bin/env bash
# git sync "message": commit local changes, pull from GitHub, push to GitHub.
# Run from a normal VS Code terminal (pushing needs the GitHub sign-in prompt).
set -e
msg="${*:-Update $(date +%Y-%m-%d)}"

if [ -n "$(git status --porcelain)" ]; then
  echo "== Files to commit =="
  git add -A
  git status --short
  git commit -q -m "$msg"
  echo "Committed: $msg"
else
  echo "Nothing new to commit."
fi

echo "== Pulling from GitHub (Codex's changes) =="
git pull --no-rebase --no-edit origin main || {
  echo; echo "STOPPED: pull hit a problem (likely a merge conflict). Fix it, commit, then run git sync again."; exit 1; }

echo "== Pushing to GitHub =="
git push origin main || { echo; echo "STOPPED: push failed. Nothing was lost; your commits are still local."; exit 1; }

echo; git status -sb | head -1
echo "Done. Local and GitHub are in sync."
