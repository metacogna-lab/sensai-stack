# Sensai Stack

> A CEO/founder knowledge layer built on top of [sensai](https://github.com/garrytan/sensai).
> Wiki that compounds, commitments that never disappear, a daily brief that pulls from everything.

Sensai Stack turns Claude Code into a personal chief of staff. It adds a Karpathy-style LLM knowledge wiki, structured Client Notes, a CEO Heads-Up Display, and an Exec Assistant with a hard approval gate — all layered on top of the full sensai engineering skill set.

**Two layers in one install:**

| Layer | What it does |
|-------|-------------|
| **Sensai Stack** (this repo) | CEO workflow: wiki, client notes, HUD, exec assistant |
| **sensai core** (inherited) | Engineering: plan, review, QA, ship, browse, security |

---

## Initialization

Run these phases in order when setting up a new Sensai Stack instance. Each phase builds on the previous one.

### Phase 0 — Rename (one-time, fork setup)

Renames the sensai codebase to your brand. Already done in this repo (`gstack → sensai`).

If you're forking this repo for a new name, run:

```bash
# Inventory before touching anything
grep -rIn --exclude-dir=node_modules --exclude-dir=.git \
  -e 'sensai' -e 'SenSai' -e 'SENSAI' . | tee rename-inventory.txt

# Then: sed passes for your-name/YourName/YOUR_NAME
# Then: bun run gen:skill-docs
# Then: bun test
```

**Do NOT rename:** `bun`, `playwright`, `onnxruntime` imports, CHANGELOG history, `gbrain` project name.

Report: [`tasks/reports/p0-rename.md`](tasks/reports/p0-rename.md)

---

### Phase 1 — Wiki Core

Sets up the raw/wiki two-layer knowledge architecture and the deterministic commit gate.

```
raw/           ← immutable. Drop emails, transcripts, docs here.
wiki/          ← you own it. Compiled by the agent from raw/.
  index.md     ← catalog of all pages
  log.md       ← append-only activity timeline
  overview.md  ← evolving company synthesis
  hud/         ← today.md lives here
  clients/     ← Client Notes
  people/      ← stakeholders
  decisions/   ← decision log
  commitments/ ← promises with owner + due dates
  concepts/    ← products, markets, initiatives
```

**Commit gate** — blocks commits when contradictions exist:

```bash
bin/sensai-wiki-gate      # exit 0 = clean, exit 1 = unresolved contradictions
```

**Run the ingest proof:**

> Drop a transcript in `raw/clients/<slug>/`. Ask Claude: "Ingest this transcript." It compiles client page, commitments, people, and updates index.md + log.md.

Report: [`tasks/reports/p1-wiki-core.md`](tasks/reports/p1-wiki-core.md)

---

### Phase 2 — Client Notes

Structures every client into a consistent 7-section page with an append-only history and a commitment ledger that tracks superseded promises.

**Client page structure:**

1. **Snapshot** — pipeline position, budget, decision date
2. **Waiting On** — open actions with owner + due
3. **Commitments Ledger** — all promises: `open | overdue | done | superseded`
4. **Sentiment & Signals** — trend + evidence; drop flag on negative shift
5. **Open Threads** — unresolved questions with source citations
6. **People** — stakeholders with role/influence
7. **History** — newest entry first, each cites a raw source

**Superseded commitments are never deleted** — they get a struck row in the ledger and a `superseded_by:` wikilink in their frontmatter.

**Overdue** = `due < today` and `status: open`. Surfaces automatically in the HUD "At Risk" section.

Report: [`tasks/reports/p2-client-notes.md`](tasks/reports/p2-client-notes.md)

---

### Phase 3 — CEO Heads-Up Display

The `/sensai-brief` skill compiles `wiki/hud/today.md` from live wiki state.

```bash
/sensai-brief    # generates wiki/hud/today.md; idempotent; empty-wiki safe
```

**Five sections:**

| Section | Source |
|---------|--------|
| **Decide Today** | Open decisions + HARD contradictions + due-today commitments |
| **At Risk** | Overdue commitments + sentiment drops |
| **Client Pulse** | Per-client: waiting on, last touch, next action |
| **Handled** | Exec Assistant actions from last 24h |
| **Signal In** | Ingest events from last 7 days |

Idempotent: re-running same day overwrites `today.md` in-place. One `log.md` entry per generation. If wiki is empty, prints "No signal yet" gracefully — no error.

Report: [`tasks/reports/p3-hud.md`](tasks/reports/p3-hud.md)

---

### Phase 4 — Executive Assistant

The `/sensai-assist` skill handles 6 CEO workflow tasks with a hard approval gate.

```bash
/sensai-assist   # activates on: "draft a follow-up", "meeting prep",
                 # "chase threads", "ingest this transcript",
                 # "triage my calendar", "daily digest"
```

**Six capabilities:**

| Capability | Gate |
|-----------|------|
| Follow-up drafting | CEO approves before send |
| Meeting prep | None — read-only |
| Thread chasing | CEO approves before send |
| Transcript intake | None — auto-ingest (HARD conflict blocks) |
| Calendar triage | CEO approves before write |
| Daily digest | None — read-only |

**Hard rules:**
- Zero external sends without logged CEO approval.
- Every gated action — approved OR denied — written to `wiki/log.md`.
- Prompt injection in external content → BLOCK, log, report. No partial execution.

Every approved action appears in the next `/sensai-brief` Handled section.

Report: [`tasks/reports/p4-exec-assistant.md`](tasks/reports/p4-exec-assistant.md)

---

## Quick start (new instance)

```bash
# 1. Install
git clone https://github.com/metacogna-lab/sensai-stack.git ~/.claude/skills/sensai
cd ~/.claude/skills/sensai && ./setup

# 2. Initialize your wiki
mkdir -p raw/clients wiki/clients wiki/commitments wiki/people
cp wiki/index.md wiki/log.md wiki/overview.md .  # already scaffolded

# 3. Drop your first raw source
cp my-intro-call.md raw/clients/your-client/2026-01-01-intro-call.md

# 4. Ingest it
# In Claude Code: "Ingest the Acme intro call transcript"

# 5. Run your first brief
# In Claude Code: /sensai-brief
```

---

## Inherited skills (sensai core)

All original sensai engineering skills are available unchanged:

| Workflow | Skills |
|----------|--------|
| **Think** | `/office-hours`, `/autoplan` |
| **Plan** | `/plan-ceo-review`, `/plan-eng-review`, `/plan-design-review` |
| **Build** | `/careful`, `/freeze`, `/guard` |
| **Review** | `/review`, `/codex`, `/cso` |
| **Test** | `/qa`, `/qa-only`, `/benchmark` |
| **Ship** | `/ship`, `/land-and-deploy`, `/canary` |
| **Reflect** | `/retro`, `/investigate`, `/learn` |
| **Browse** | `/browse`, `/open-sensai-browser`, `/pair-agent` |
| **Design** | `/design-consultation`, `/design-shotgun`, `/design-html` |

---

## SENSAI.md schema

`SENSAI.md` is the single source of truth for both the agent and developers. It defines:
- **Wiki operating rules** (layers, page types, operations, gates, conventions)
- **Client Notes spec** (7-section structure, ingest flow, superseded/overdue rules)
- **HUD spec** (5 sections, idempotency, citation requirements)
- **Exec Assistant spec** (6 capabilities, approval gate rules, injection defenses)
- **Developer commands** (bun install, bun test, bun run build, etc.)

Read it before modifying any wiki behavior.

---

## Architecture

```
raw/          ← immutable inputs (never written by agent)
wiki/         ← compiled knowledge (agent-owned)
bin/          ← CLI scripts (sensai-wiki-gate, sensai-upgrade, ...)
sensai-brief/ ← /sensai-brief skill (CEO HUD)
sensai-assist/← /sensai-assist skill (Exec Assistant)
scripts/      ← TypeScript build/eval/resolver scripts
browse/       ← headless browser daemon
lib/          ← shared utilities (redact, worktree, conductor-env)
tasks/        ← initialization task list + phase reports
```

---

## Privacy

- `raw/` material stays on local disk. Never committed to remote unless explicitly added.
- Cloud synthesis is explicit: the agent announces what it will synthesize before processing.
- Fields marked `redact: true` in frontmatter are stripped before any export.
- `wiki/log.md` provides a full audit trail of every agent action.

---

## License

MIT. Fork it, adapt it, run it as your own.
