# GitHub: push and pull

Repo: https://github.com/TeamPaintbrush/mississippi-delta

Run these in a normal **VS Code terminal**, with the terminal open in the Mississippi-delta folder. Don't run them from the Claude Code terminal. Pushing there hangs on the GitHub sign-in prompt.

## Push: VS Code to GitHub

```
git push origin main
```

Sends your **committed** work from VS Code up to GitHub. Commit first. Uncommitted files are never pushed.

## Pull: Codex to GitHub to VS Code

```
git pull origin main
```

Brings changes that Codex pushed to GitHub down into VS Code.

## Usual order

1. `git pull origin main`: get Codex's latest work first.
2. Do your work and commit it.
3. `git push origin main`: send it to GitHub.

Pulling first avoids merge conflicts when both you and Codex have changed the same files.

## Check where you stand

```
git status -sb
```

- `ahead N`: you have commits to push.
- `behind N`: GitHub has commits to pull.
- Neither: you're in sync.
