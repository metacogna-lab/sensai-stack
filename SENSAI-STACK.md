# Sensai Stack

A CEO/founder knowledge system built on Claude Code. Maintains a structured wiki
from raw meeting transcripts, emails, and documents — and turns it into a daily
heads-up display, executive assistant, and searchable record of everything that
matters in your business.

---

## What it does

You drop raw material (transcripts, emails, docs) into `raw/`. The agent compiles
it into a structured wiki in `wiki/`. Every morning you get a brief. Every time
you need to know something about a client or commitment, you ask.

```
raw/  →  /sensai-ingest  →  wiki/  →  /sensai-brief  →  wiki/hud/today.md
                                   →  /sensai-query   →  cited answer
                                   →  /sensai-assist  →  drafted email / calendar action
```

---

## Core concepts

### Two-layer architecture

| Layer | Path | Ownership | Rule |
|-------|------|-----------|------|
| Raw | `raw/` | You | Immutable. Never written by the agent. |
| Wiki | `wiki/` | Agent | Compiled and maintained. Never contains verbatim raw text. |

Raw material never leaves local disk. Cloud synthesis is explicit — the agent
announces what it will send to the model before processing.

### Page types

| Type | Path | Purpose |
|------|------|---------|
| `client` | `wiki/clients/` | Full account state: snapshot, commitments, sentiment, people, history |
| `commitment` | `wiki/commitments/` | Individual promise — made or received, with owner and due date |
| `decision` | `wiki/decisions/` | Business decision with options, chosen path, rationale |
| `person` | `wiki/people/` | Stakeholder — role, org, relationship notes |
| `concept` | `wiki/concepts/` | Market, product, or strategy knowledge page |
| `hud` | `wiki/hud/` | Generated daily brief — do not hand-edit |

### Wiki navigation

Every wiki page cross-links with `[[wikilinks]]`. `wiki/index.md` is the entry
point — the agent reads it first on every query.

---

## Skills

### `/sensai-ingest`

Reads a raw source file and updates 10–15 wiki pages.

```
/sensai-ingest
ingest this transcript
process raw/clients/acme/2026-07-10-qbr.md
```

Pipeline: validate → injection check → classify → plan pages → contradiction check
→ write pages → update index → run commit gate → offer next actions.

HARD contradictions pause ingest and ask you to resolve before writing.

### `/sensai-query`

Answers questions from the wiki with cited wikilinks.

```
/sensai-query
What's the status with Acme?
What commitments are overdue?
What do we know about Nova Systems' procurement process?
```

Never reads `raw/`. If the answer isn't in the wiki, it tells you what to ingest.

### `/sensai-brief`

Compiles `wiki/hud/today.md` — the CEO Heads-Up Display.

```
/sensai-brief
```

Five sections: Decide Today · At Risk · Client Pulse · Handled · Signal In.
Idempotent — re-running the same day overwrites in-place.

### `/sensai-assist`

Executive assistant: draft emails, prep for meetings, chase threads, triage calendar.
Every external action (send, calendar write) requires your explicit approval before
executing.

```
/sensai-assist
Draft a follow-up to Jane about the SOW
Prep me for the Acme call at 2pm
What needs chasing this week?
```

Full audit trail in `wiki/log.md`. Injection defenses active on external content.

---

## Commands

```bash
# Install
bun install

# Run all tests
bun test

# Run a single test file
bun test test/sensai-wiki-privacy.test.ts

# Regenerate skill docs from templates
bun run gen:skill-docs

# Check skill health
bun run skill:check
```

### Wiki operations (shell)

```bash
# Run the commit gate (blocks if any page has unresolved status or missing frontmatter)
bin/sensai-wiki-gate wiki/

# Lint changed pages + wikilinked neighbors
bin/sensai-wiki-lint

# Full wiki lint sweep
bin/sensai-wiki-lint --scope full

# Generate today's brief headlessly (idempotent)
bin/sensai-daily-brief

# Force-regenerate brief
bin/sensai-daily-brief --force

# Import an email into raw/
bin/sensai-email-import < email.eml
bin/sensai-email-import --out raw/clients/acme/ < email.eml

# Sync people pages into gbrain (optional)
bin/sensai-gbrain-people-sync
bin/sensai-gbrain-people-sync --full
```

### Configuration

```bash
# View all settings
bin/sensai-config list

# Common settings
bin/sensai-config set wiki_dir ~/sensai-wiki
bin/sensai-config set model claude-sonnet-4-6
bin/sensai-config set proactive true
```

---

## Daily workflow

| Time | Action | How |
|------|--------|-----|
| Morning | Generate brief | `/sensai-brief` or cron at 7am |
| After calls | Ingest transcript | `/sensai-ingest` |
| After emails | Import + ingest | `bin/sensai-email-import` → `/sensai-ingest` |
| Ad hoc | Query the wiki | `/sensai-query` |
| Before calls | Meeting prep | `/sensai-assist` |
| Follow-up | Draft + approve | `/sensai-assist` |
| Friday | Weekly review | See [demo/weekly-review.md](./demo/weekly-review.md) |

---

## Directory structure

```
.
├── SENSAI.md                    # Developer + wiki operating schema
├── SENSAI-STACK.md              # This file
├── bin/
│   ├── sensai-daily-brief       # Headless brief generator (cron-friendly)
│   ├── sensai-email-import      # Normalize .eml → raw/email/
│   ├── sensai-gbrain-people-sync # Index people pages into gbrain
│   ├── sensai-wiki-gate         # Commit gate (blocks unresolved pages)
│   └── sensai-wiki-lint         # Scoped wiki linter
├── demo/
│   ├── morning-brief.md         # Daily HUD workflow
│   ├── ingest-transcript.md     # Process meeting transcripts
│   ├── ingest-email.md          # Import and ingest emails
│   ├── query-wiki.md            # Query the wiki
│   ├── commitment-tracking.md   # Create, update, supersede commitments
│   ├── log-decision.md          # Document business decisions
│   ├── client-review.md         # Deep dive into a client account
│   ├── exec-assistant.md        # Draft, prep, chase, calendar
│   ├── weekly-review.md         # Weekly cadence review
│   ├── external-connectors.md   # Integrate email, calendar, CRM, docs
│   └── configuration.md         # Environment, cron, model, privacy settings
├── raw/                         # Immutable source material (local only)
│   ├── clients/                 # Client transcripts and notes
│   ├── email/                   # Imported emails
│   ├── transcripts/             # Meeting recordings
│   ├── docs/                    # Exported documents
│   └── connectors/              # Connector documentation
├── sensai-ingest/SKILL.md       # /sensai-ingest skill
├── sensai-query/SKILL.md        # /sensai-query skill
├── sensai-brief/SKILL.md        # /sensai-brief skill
├── sensai-assist/SKILL.md       # /sensai-assist skill
├── test/
│   └── sensai-wiki-privacy.test.ts  # Privacy boundary tests
└── wiki/                        # Compiled wiki (agent-owned)
    ├── index.md                 # Navigation entry point
    ├── overview.md              # Stack overview
    ├── log.md                   # Operation log (ingest, query, brief, assist)
    ├── clients/                 # Client pages
    ├── commitments/             # Commitment pages
    ├── decisions/               # Decision pages
    ├── people/                  # People pages
    ├── concepts/                # Concept / knowledge pages
    └── hud/                     # Generated briefs
        └── today.md             # Current brief
```

---

## Optional: daily brief cron

Generate `wiki/hud/today.md` automatically at 7am:

```bash
crontab -e
# Add:
0 7 * * * ~/.claude/skills/sensai/bin/sensai-daily-brief >> ~/.sensai/daily-brief.log 2>&1
```

---

## Optional: gbrain people graph

After installing gbrain (`/setup-gbrain`), relationship queries work across your
people pages:

```
Who do we know at Acme?
Find a path to the CFO at Nova Systems.
Who do we know in logistics?
```

gbrain is optional — the wiki is always the source of truth.

---

## Gates and safety

| Gate | What it blocks |
|------|---------------|
| Commit gate | Wiki commit if any page has `Status: Unresolved` or missing frontmatter |
| HARD contradiction | Ingest write if new info directly contradicts existing wiki |
| Approval gate | Exec assistant external action without explicit CEO confirmation |
| Injection defense | Execution of prompt-injection payloads in external content |

All gated actions — approved or denied — are logged to `wiki/log.md`.

---

## Initialization

See `.agents/` directory for the PRD and initialization instructions.
Run phases P0 → P4 in order to stand up a new Sensai Stack instance.

---

## Further reading

- [SENSAI.md](./SENSAI.md) — full developer and wiki operating schema
- [demo/](./demo/) — step-by-step workflow guides
- [demo/external-connectors.md](./demo/external-connectors.md) — connect email, calendar, CRM
- [demo/configuration.md](./demo/configuration.md) — all settings and environment variables
