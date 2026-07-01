# Sensai Stack — Next Steps for the Agent

These are concrete, self-contained tasks an agent can execute without additional input.
Each task includes acceptance criteria so the agent knows when it's done.

---

## Tier 1 — High value, low risk (do these first)

### T1-01: Add `/sensai-ingest` skill ✓ COMPLETE

**Why:** Currently ingest is an ad-hoc instruction ("ingest this transcript"). A dedicated skill makes the pipeline consistent and discoverable.

**What to build:**
- `sensai-ingest/SKILL.md.tmpl` with name `sensai-ingest`
- Steps: validate raw source → classify page type → update 10–15 wiki pages → update index.md + overview.md → append log.md → run commit gate
- Support: transcript, email, doc (auto-detected from frontmatter `source:` field)
- On HARD contradiction: surface via AskUserQuestion before writing any wiki page
- On injection attempt: BLOCK + log

**Acceptance criteria:**
- [x] `bun run gen:skill-docs` generates `sensai-ingest/SKILL.md`
- [x] Skill is reachable as `/sensai-ingest` in Claude Code
- [x] SENSAI.md INGEST operation updated to reference the skill
- [x] `bun test` passes (Tier 1)

---

### T1-02: Add `/sensai-query` skill ✓ COMPLETE

**Why:** Currently queries are unstructured. A skill enforces the index-first → drill-in → cite → file-back pattern.

**What to build:**
- `sensai-query/SKILL.md.tmpl` with name `sensai-query`
- Steps: read index.md → identify relevant pages → drill in → answer with `[[wikilink]]` citations → offer to file the answer as a wiki page if it's reusable
- Never query raw/ directly — synthesize from wiki/ only
- If answer requires information not yet in wiki: trigger INGEST suggestion

**Acceptance criteria:**
- [x] Skill generated and reachable as `/sensai-query`
- [x] Sample query ("What's the status with Acme?") returns cited answer from `wiki/clients/acme.md`
- [x] Answer-filing flow (AskUserQuestion) works

---

### T1-03: Bootstrap a second client ✓ COMPLETE

**Why:** The wiki currently has one client (Acme). Multi-client is the normal state. Testing it validates that:
- `wiki/index.md` handles multiple clients correctly
- `/sensai-brief` Client Pulse renders multiple rows
- Cross-client commitment sorting works

**What to build:**
- `raw/clients/nova-systems/2026-07-01-intro-call.md` — minimal sample transcript (different stage: early prospect, no budget yet)
- Ingest → compile `wiki/clients/nova-systems.md` with full 7-section structure
- Update index.md, log.md
- Regenerate `wiki/hud/today.md` — Client Pulse should show 2 clients

**Acceptance criteria:**
- [x] `wiki/clients/nova-systems.md` exists with valid frontmatter
- [x] `wiki/index.md` has both acme and nova-systems entries
- [x] `wiki/hud/today.md` Client Pulse shows 2 rows
- [x] `bin/sensai-wiki-gate wiki` exits 0

---

### T1-04: Frontmatter validation in commit gate ✓ COMPLETE

**Why:** The commit gate currently only checks for `Status: Unresolved`. It doesn't validate that required frontmatter fields are present. A missing `due:` on a commitment or a missing `type:` on any page will silently break the HUD queries.

**What to build:**
- Extend `bin/sensai-wiki-gate` (or create `bin/sensai-wiki-lint`) to:
  - Check every `.md` file in `wiki/` has a YAML frontmatter block
  - Check required fields: `type`, `title`, `updated`
  - For `type: commitment`: also check `owner`, `due`, `status`
  - For `type: client`: also check `status`, `sentiment`
  - Print a clear error per missing field
- Wire into the same gate call (or as a second step in the check)

**Acceptance criteria:**
- [x] Missing `type:` on any wiki page causes gate to exit 1
- [x] Missing `due:` on a commitment causes gate to exit 1
- [x] Valid wiki exits 0
- [x] `bun test` passes

---

### T1-05: Add a decisions log workflow ✓ COMPLETE

**Why:** The `wiki/decisions/` directory exists but there's no workflow to create decision pages. Decisions are a critical CEO artifact — what was decided, who decided, why, what was rejected.

**What to build:**
- Decision page frontmatter schema: `type: decision`, `status: open|decided|reversed`, `decided_by`, `decided_on`, `options`, `chosen`, `rationale`
- Sample decision: `wiki/decisions/2026-07-01-vendor-selection.md` — documenting the Acme evaluation decision criteria
- SENSAI.md: add decision page spec to `## Page types`
- HUD "Decide Today" section already reads decision pages; verify it picks up the new page

**Acceptance criteria:**
- [x] `wiki/decisions/2026-07-01-vendor-selection.md` with valid frontmatter
- [x] Decision shows in `wiki/index.md` under a `## Decisions` section
- [x] `wiki/hud/today.md` Decide Today section lists it (status: open)
- [x] SENSAI.md page types section updated

---

## Tier 2 — Infrastructure and automation

### T2-01: Daily digest cron (opt-in) ✓ COMPLETE

**Why:** `/sensai-brief` is invoked manually. A daily cron that generates `wiki/hud/today.md` automatically means the CEO wakes up to a ready brief.

**What to build:**
- `bin/sensai-daily-brief` — shell script that runs the brief generation headlessly
- Adds a `sensai_daily_brief_cron` entry to SENSAI.md (off by default)
- Documents how to enable via `crontab`: `0 7 * * * ~/.claude/skills/sensai/bin/sensai-daily-brief`
- Script must: check wiki exists, run the brief logic, append exactly 1 log.md entry, exit 0 or 1

**Acceptance criteria:**
- [x] `bin/sensai-daily-brief` is executable and exits 0 on the current wiki
- [x] Running it twice same day produces one log.md entry (idempotency)
- [x] SENSAI.md documents how to enable the cron

---

### T2-02: Privacy redaction verification test ✓ COMPLETE

**Why:** The privacy boundary (raw/ never leaves, redact: true honored) has no automated test. One failing test is enough to catch regressions.

**What to build:**
- `test/sensai-wiki-privacy.test.ts` — tests:
  1. `wiki/` pages do not contain content that verbatim-matches `raw/` source (they should synthesize, not copy)
  2. Any frontmatter field `redact: true` has its value replaced in the wiki page body
  3. `raw/` directory is not referenced in any wiki page body (only `[[wikilinks]]` to wiki/ are valid citations; raw references belong in `sources:` frontmatter only)

**Acceptance criteria:**
- [x] `bun test test/sensai-wiki-privacy.test.ts` passes
- [x] Tests cover the 3 scenarios above
- [x] Any future `redact: true` field in a wiki page would fail test 2

---

### T2-03: Scoped lint command ✓ COMPLETE

**Why:** The SENSAI.md spec says "LINT: scoped to changed pages + graph neighbors." Currently there's no `lint` command. Full sweep is too slow at scale.

**What to build:**
- `bin/sensai-wiki-lint [--scope changed|full]`
  - `--scope changed` (default): identify changed pages from `git diff`, run lint only on those pages + their wikilinked neighbors
  - `--scope full`: lint every page in wiki/
  - Lint checks: frontmatter required fields, wikilinks resolve (target page exists), `due` dates are valid ISO dates, `contradiction` is one of `none|soft|scope|hard`
- Document in SENSAI.md under Operations

**Acceptance criteria:**
- [x] `bin/sensai-wiki-lint` exits 0 on current wiki
- [x] Planted broken wikilink (`[[clients/nonexistent]]`) causes exit 1
- [x] `--scope changed` only lints changed files (fast path)
- [x] SENSAI.md Operations section updated

---

## Tier 3 — Integrations (requires external setup)

### T3-01: Email connector scaffold ✓ COMPLETE

**Why:** Raw/ should accept real email. The connector handles the auth boundary so the agent never touches credentials.

**What to build:**
- `raw/connectors/email/README.md` — documents the expected input format
- `bin/sensai-email-import` — script stub that accepts a `.eml` file, strips attachments, writes a normalized `.md` to `raw/email/YYYY-MM-DD-{subject-slug}.md`
- Normalized format: frontmatter (`type: raw, source: email, date:, from:, to:, subject:`) + plain text body
- No auth in the script — user pipes email content in, the agent reads the output file

**Acceptance criteria:**
- [x] `echo "From: test@example.com\nSubject: Test" | bin/sensai-email-import` writes a valid raw markdown file
- [x] Output file has correct frontmatter structure
- [x] Agent can ingest the output file via `/sensai-ingest`

---

### T3-02: gbrain people graph ✓ COMPLETE

**Why:** As people/ grows, wikilinks don't show relationship paths. gbrain's graph traversal can answer "who knows who" and "find path from me to CFO Sarah at Acme."

**What to build:**
- After `/setup-gbrain`, wire `wiki/people/*.md` pages as gbrain nodes
- Add a `## GBrain Search Guidance` block to SENSAI.md for people queries
- Document: "Use `gbrain search` for people relationship queries; use wikilinks for citation"
- Add `sensai-gbrain-people-sync` to the `bin/sensai-daily-brief` flow (optional, noop if gbrain not installed)

**Acceptance criteria:**
- [x] Requires gbrain installed; skips cleanly if not
- [x] `gbrain search "Acme stakeholders"` returns jane-doe + john-roe
- [x] SENSAI.md GBrain block updated

---

## Maintenance tasks

### M-01: Update `.gitignore` to track wiki/

**Why:** `.gitignore` currently has a stale entry that causes `git status` noise. Verify `wiki/*.md` files are tracked, `raw/` is gitignored (client privacy), and `wiki/hud/today.md` is tracked (it's a generated artifact but useful in history).

```bash
# Check current state
git status --short | grep wiki
cat .gitignore | grep -E "raw/|wiki/"
```

**Acceptance criteria:**
- [ ] `wiki/` is tracked (committed)
- [ ] `raw/` is gitignored
- [ ] No unexpected noise in `git status`

---

### M-02: Merge `rename/gstack-to-sensai` → `main`

**Why:** All P0–P4 work is on `rename/gstack-to-sensai`. Main is still at the pre-P0 state.

```bash
git checkout main
git merge --no-ff rename/gstack-to-sensai \
  -m "merge: SenSai initialization — P0 rename through P4 exec assistant"
git push origin main
```

**Acceptance criteria:**
- [ ] `main` has all 7 commits from the init branch
- [ ] `bun test` passes on main
- [ ] `git log --oneline -10` on main shows the full P0–P4 history

---

### M-03: Tag the initialization release

```bash
git tag -a v2.0.0-sensai-init \
  -m "SenSai Stack initialization complete: wiki core, client notes, HUD, exec assistant"
git push origin v2.0.0-sensai-init
```

**Acceptance criteria:**
- [ ] Tag visible at `github.com/metacogna-lab/sensai-stack/releases`
