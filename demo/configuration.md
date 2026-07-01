# Configuration

All Sensai Stack configuration is managed through `bin/sensai-config` and
environment variables. Settings persist to `~/.sensai/config.json`.

---

## Quick start

```bash
# View all current settings
bin/sensai-config list

# Get a single setting
bin/sensai-config get wiki_dir

# Set a value
bin/sensai-config set wiki_dir /path/to/your/wiki
```

---

## Core paths

### Wiki directory

```bash
bin/sensai-config set wiki_dir ~/sensai-wiki
# or
export SENSAI_WIKI_DIR=~/sensai-wiki
```

Default: `wiki/` relative to the repo root.

If you keep your wiki outside the repo (recommended for production — keeps client
data separate from the codebase), set an absolute path.

### Raw sources directory

```bash
bin/sensai-config set raw_dir ~/sensai-wiki/raw
# or
export SENSAI_RAW_DIR=~/sensai-wiki/raw
```

Default: `raw/` relative to the repo root.

### Log file

```bash
bin/sensai-config set log_file ~/sensai-wiki/wiki/log.md
```

Default: `wiki/log.md` relative to wiki directory.

---

## API key

Sensai uses Claude via the Anthropic API. Set your key:

```bash
export ANTHROPIC_API_KEY=sk-ant-...
```

For Conductor workspaces, the env-shim promotes `SENSAI_ANTHROPIC_API_KEY` to
`ANTHROPIC_API_KEY` automatically. Never echo the key to stdout, logs, or shell
history.

---

## Daily brief cron

The daily brief cron generates `wiki/hud/today.md` at 7am without a manual `/sensai-brief`.

```bash
# Enable (adds to crontab)
crontab -e
# Add this line:
0 7 * * * ~/.claude/skills/sensai/bin/sensai-daily-brief >> ~/.sensai/daily-brief.log 2>&1
```

Manual flags:

| Flag | Effect |
|------|--------|
| `--force` | Regenerate even if today's brief already exists |
| `--dry-run` | Check state without writing anything |

```bash
bin/sensai-daily-brief --dry-run   # preview
bin/sensai-daily-brief --force     # force regeneration
```

When the `claude` CLI is available, the cron runs the full LLM brief. Without it,
a stub brief is generated from frontmatter stats so the cron never silently fails.

---

## Model selection

```bash
bin/sensai-config set model claude-sonnet-4-6      # default — best coding/synthesis
bin/sensai-config set model claude-haiku-4-5       # faster, lower cost for agents
bin/sensai-config set model claude-opus-4-8        # maximum reasoning
```

Skill-level override: set `model:` in the skill's frontmatter to pin a specific model
for that skill.

---

## Proactive mode

When proactive mode is on, the agent surfaces suggestions (e.g., "this client
hasn't been touched in 10 days") without being asked.

```bash
bin/sensai-config set proactive true    # default
bin/sensai-config set proactive false   # suppress suggestions
```

---

## Privacy and redaction

### Redact fields from cloud synthesis

Mark any frontmatter field with `redact: true` to strip it before the page is sent
to any cloud model:

```yaml
---
type: client
title: Acme Corp
budget: $2.4M              # will be sent
budget_internal: $1.8M     # redact: true → stripped
redact: true
---
```

### Disable ML scan (emergency)

```bash
export SENSAI_SECURITY_OFF=1
```

This disables the ML-based injection scanner. The canary token check is still
active even with this flag. Use only in emergencies when the scanner is blocking
legitimate content.

### Local-only mode

To prevent any content from reaching a cloud model:

```bash
bin/sensai-config set local_only true
```

In local-only mode, BRIEF and QUERY operations work from frontmatter only (no
synthesis). INGEST is blocked. Use for reviewing the wiki without network access.

---

## gbrain (optional)

gbrain enables relationship graph queries across people pages. It is optional —
the wiki works fully without it.

```bash
# Initial setup
/setup-gbrain

# Manual sync after adding people pages
bin/sensai-gbrain-people-sync

# Full reindex
bin/sensai-gbrain-people-sync --full

# Disable gbrain (keep installed but skip sync)
bin/sensai-config set gbrain.enabled false
```

gbrain is automatically synced in `bin/sensai-daily-brief` when installed.

---

## Sentiment thresholds

Default: any shift from `positive` → `neutral` or worse triggers `sentiment_flag: drop`.

Override per-client in frontmatter:

```yaml
# wiki/clients/nova-systems.md
---
sentiment_drop_threshold: neutral-to-negative  # only flag if drops to negative
---
```

Valid values: `any-negative-shift` (default) | `neutral-to-negative`

---

## Commit gate

The commit gate (`bin/sensai-wiki-gate`) runs before any wiki commit. It exits 1
if any page has `Status: Unresolved` or missing required frontmatter.

```bash
# Run manually
bin/sensai-wiki-gate wiki/

# Run lint (scoped to changed pages + neighbors)
bin/sensai-wiki-lint

# Full lint sweep
bin/sensai-wiki-lint --scope full
```

---

## Environment variable reference

| Variable | Default | Purpose |
|----------|---------|---------|
| `SENSAI_WIKI_DIR` | `./wiki` | Path to wiki directory |
| `SENSAI_RAW_DIR` | `./raw` | Path to raw sources directory |
| `ANTHROPIC_API_KEY` | — | Required for LLM synthesis |
| `SENSAI_ANTHROPIC_API_KEY` | — | Conductor workspace alias (auto-promoted) |
| `SENSAI_SECURITY_OFF` | `0` | Emergency: disable ML scan (canary still active) |
| `SENSAI_HEADLESS` | `0` | Set by CI; suppresses AskUserQuestion in favor of prose |

---

## Full settings reference

```bash
bin/sensai-config list
```

| Key | Default | Description |
|-----|---------|-------------|
| `wiki_dir` | `./wiki` | Wiki directory path |
| `raw_dir` | `./raw` | Raw sources path |
| `model` | `claude-sonnet-4-6` | Default LLM model |
| `proactive` | `true` | Show proactive suggestions |
| `local_only` | `false` | Prevent cloud synthesis |
| `gbrain.enabled` | `true` | Use gbrain when installed |
| `calendar.provider` | `none` | Calendar integration (`google`, `apple`, `none`) |
| `sentiment_drop_threshold` | `any-negative-shift` | Global sentiment drop threshold |
| `skill_prefix` | `false` | Prefix skill names in output |
