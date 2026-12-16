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

## One command: git sync

```
git sync "what I changed"
```

Does the whole routine in one step:

1. Commits your changes (adds everything not in `.gitignore`).
2. Pulls Codex's changes from GitHub.
3. Pushes to GitHub.

Leave the message out and it uses "Update <date>". It stops and says why if the pull hits a conflict or the push fails. Your commits stay safe locally.

It commits **every** untracked file that isn't ignored, so move anything that shouldn't go to a public repo into `local-only/` first.

The script is `scripts/git-sync.sh`. The `git sync` alias lives in this repo's local git config, so on a fresh clone set it up once with:

```
git config alias.sync '!bash scripts/git-sync.sh'
```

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
