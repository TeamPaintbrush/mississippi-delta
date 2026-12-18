# Operational Considerations

Last updated: 2026-12-17

Append new rows; do not rewrite old ones.

| # | Guardrail | Reason | Logged |
|---|---|---|---|
| 1 | The GitHub repository is public | Anything pushed can be read, including story twists | 2026-12-17 |
| 2 | Push `main` only, from a normal VS Code terminal; never force-push | See [GitHub guide](../github.md) | 2026-12-17 |
| 3 | Licensed asset packs (`syntystore/`) are reference only and never committed | License terms | 2026-12-16 |
| 4 | Private material stays in `local-only/` | Not published | 2026-12-17 |
| 5 | Pull before starting work | Codex and Claude share the repository | 2026-12-17 |
