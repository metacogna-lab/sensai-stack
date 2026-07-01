# SenSai Initialization — Master Task List

Source: `tasks/SenSai_PRD.pdf` + `tasks/SenSai_Init_Guide.docx`
PRD spec: `.agents/SenSai_PRD.md` (local only, gitignored)

---

## Pre-flight (done)

- [x] Merge all worktrees into `main`
- [x] Create `.agents/` with PRD + Init Guide (gitignored, local)
- [x] CLAUDE.md: required header, single-test command, lib/ expansion
- [x] CLAUDE.md: expanded tree (browser-skills, model-overlays, agents, supabase, openclaw)
- [x] CLAUDE.md: Contributor dev setup + Browser skills + Model overlays sections
- [x] `scripts/resolvers/review.ts`: CODEX_BOUNDARY from single source in `hosts/codex.ts`

---

## P0 — Rename (branch: `rename/gstack-to-sensai`)

Goal: Zero `gstack` references outside CHANGELOG; `$S help` works; all inherited tests green.

- [ ] Create branch `rename/gstack-to-sensai`
- [ ] Run inventory: `grep -rIn --exclude-dir=node_modules --exclude-dir=.git -e 'gstack' -e 'GStack' -e 'GSTACK' -e '\$B\b' . | tee rename-inventory.txt`
- [ ] Show before-counts to user before any changes
- [ ] Guarded 3-pass replace: `gstack→sensai`, `GStack→SenSai`, `GSTACK→SENSAI`
- [ ] Rename CLI symbol `$B → $S` in resolvers + every `SKILL.md.tmpl` (NOT generated SKILL.md)
- [ ] Update state dir references: `~/.gstack → ~/.sensai`, `.gstack/ → .sensai/`
- [ ] Add first-run migration shim (moves existing `~/.gstack` on first boot)
- [ ] Rename `CLAUDE.md → SENSAI.md`; port gstack sections; add wiki schema skeleton (§9.4)
- [ ] Regenerate skill docs: `bun run gen:skill-docs`
- [ ] Rebuild binary: `bun run build`
- [ ] Re-run inventory — must return zero hits (excluding CHANGELOG + `.agents/`)
- [ ] Run `bun test` — all Tier 1 static tests green

Do NOT rename: bun/Playwright/onnxruntime imports, CHANGELOG history, downloaded model dirs, gbrain project name.

---

## P1 — Wiki core (branch: `feat/sensai-wiki-core`)

Goal: Sample transcript → compiled `wiki/clients/acme.md` with citations; commit gate works.

- [ ] Create wiki directory layout (from PRD §5.2):
  - `raw/{email,calendar,transcripts,crm,docs}/`
  - `raw/clients/<slug>/`
  - `wiki/{index.md,log.md,overview.md,hud/,clients/,people/,decisions/,commitments/,concepts/}`
- [ ] Expand `SENSAI.md` into full schema: Identity, Layers, Page types, Operations (INGEST/QUERY/LINT/BRIEF), Gates, Conventions (from PRD §9.4)
- [ ] Enforce frontmatter contract on every wiki page (type, title, status, confidence, contradiction, owner, due, sources, tags, updated)
- [ ] Implement 3 gates:
  - Contradiction severity: `none|soft|scope|hard`; HARD blocks ingest commit
  - Deterministic commit gate: `grep wiki/ "Status: Unresolved"` (no LLM tokens)
  - Scoped lint: changed pages + graph neighbors only; full sweep on demand
- [ ] Wire INGEST: source → ~10–15 page updates → `index.md` + `overview.md` → `log.md` entry
- [ ] Prove it: drop sample transcript in `raw/clients/acme/`; ingest → `wiki/clients/acme.md` with citations + index/log/overview updates

---

## P2 — Client Notes (branch: `feat/sensai-client-notes`)

Goal: New client bootstraps from one transcript; commitments have owner/due/status; superseded never deleted.

- [ ] Implement Client page structure (PRD §7.1): Snapshot, Waiting On, Commitments Ledger, Sentiment & Signals, Open Threads, People, History
- [ ] Ingest → Client Notes flow (PRD §7.2): transcript → snapshot + waiting-on + ledger + sentiment
- [ ] New promises → commitment entries with frontmatter + due date + cross-link to `commitments/`
- [ ] Contradiction severity-classify; HARD conflicts block + notify
- [ ] Privacy boundary: raw material stays local; cloud synthesis is explicit + logged; redaction tags honored
- [ ] Sentiment-drop flag (threshold configurable in `SENSAI.md`)
- [ ] Prove: bootstrap new client from single transcript; show overdue commitment; show superseded commitment (struck + annotated)

---

## P3 — CEO Heads-Up Display (branch: `feat/sensai-hud`)

Goal: `/sensai brief` renders all 5 sections; idempotent re-runs; empty-wiki safe.

- [ ] Build `/sensai brief` as a gstack-style role skill
- [ ] Run gstack preamble first (update check, session tracking, self-improvement log)
- [ ] Read `wiki/index.md`; select pages by frontmatter (status=active, due within horizon, contradiction≠none)
- [ ] Rank: open decisions + HARD conflicts → overdue commitments → client next-actions
- [ ] Render 5 sections into `wiki/hud/today.md` (each line cites ≥1 wiki page):
  - **Decide Today** — open decisions + HARD conflicts + commitments due
  - **At Risk** — overdue commitments + sentiment drops
  - **Client Pulse** — per-client: waiting-on, last touch, next action
  - **Handled** — Exec Assistant log entries (last 24h)
  - **Signal In** — overnight ingests + overview delta
- [ ] Write `today.md` idempotently (re-run = update-in-place + exactly 1 `log.md` entry per generation)
- [ ] Empty-wiki case returns graceful "no signal yet", not error
- [ ] Offer 2–4 next actions via AskUserQuestion format

---

## P4 — Executive Assistant (branch: `feat/sensai-exec-assistant`)

Goal: Zero external sends without logged approval; Handled section populated; injection defenses active.

- [ ] Build `/sensai assist` as a gstack-style role skill
- [ ] Implement 6 capabilities with gates (PRD §8.1):
  - Follow-up drafting (gate: CEO approves before send)
  - Meeting prep (no gate — read-only)
  - Thread chasing (gate: CEO approves before send)
  - Transcript intake (auto-ingest; hard-conflict block)
  - Calendar triage (gate: CEO approves before write)
  - Daily digest (no gate — read-only)
- [ ] Approval gate: every gated action surfaced via AskUserQuestion; resolution written to `log.md`
- [ ] Reuse gstack message-composition patterns + browser daemon for web actions
- [ ] Prompt-injection defenses (L1–L6, canary token) ENABLED when reading hostile web content; BLOCK → log layer scores + abort action (no partial send)
- [ ] Every assistant action appears in next morning's HUD Handled section
- [ ] Prove: transcript → client-note updates + gated draft follow-up; zero un-approved sends; `log.md` audit trail

---

## P5 — Scale (optional, deferred)

- [ ] Hybrid search / gbrain graph integration
- [ ] Scoped lint automation (timer-based)
- [ ] Trigger: wiki grows to hundreds of pages

---

## Open questions (PRD §11)

1. HUD web view (stretch) or Markdown-only for v1?
2. Which connectors are must-have at P1 (email + calendar + transcripts) vs. deferred (CRM, Slack)?
3. gbrain graph from P1 for people/client relationships, or stay index-first until scale forces it?
4. Exact sentiment-drop threshold? Per-client tunable?
5. Approval UX: inline AskUserQuestion vs. batched end-of-day approval queue?
