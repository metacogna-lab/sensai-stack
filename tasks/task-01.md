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

## P0 — Rename ✓ COMPLETE (commit `915132a`)

Goal: Zero `gstack` references outside CHANGELOG; `$S help` works; all inherited tests green.

- [x] Create branch `rename/gstack-to-sensai`
- [x] Run inventory
- [x] Guarded 3-pass replace: `gstack→sensai`, `GStack→SenSai`, `GSTACK→SENSAI`
- [x] Rename CLI symbol `$B → $S` in resolvers + every `SKILL.md.tmpl`
- [x] Rename `CLAUDE.md → SENSAI.md`; add wiki schema skeleton (§9.4)
- [x] Regenerate skill docs: `bun run gen:skill-docs`
- [x] Re-run inventory — zero hits
- [x] Run `bun test` — all Tier 1 static tests green

Report: `tasks/reports/p0-rename.md`

---

## P1 — Wiki core ✓ COMPLETE (commit `6480f5d`)

Goal: Sample transcript → compiled `wiki/clients/acme.md` with citations; commit gate works.

- [x] Create wiki directory layout (from PRD §5.2)
- [x] Expand `SENSAI.md` into full schema
- [x] Enforce frontmatter contract on every wiki page
- [x] Implement commit gate (`bin/sensai-wiki-gate`) — blocks on `Status: Unresolved`
- [x] Wire INGEST: source → pages → index.md + log.md
- [x] Prove: `raw/clients/acme/2026-07-01-intro-call.md` → 7 wiki pages

Report: `tasks/reports/p1-wiki-core.md`

---

## P2 — Client Notes ✓ COMPLETE (commit `e4a6481`)

Goal: New client bootstraps from one transcript; commitments have owner/due/status; superseded never deleted.

- [x] 7-section client page structure (Snapshot, Waiting On, Ledger, Sentiment, Open Threads, People, History)
- [x] Ingest → Client Notes flow defined in SENSAI.md
- [x] New promises → commitment entries with frontmatter + due date + cross-link
- [x] Contradiction severity-classify; HARD blocks
- [x] Privacy boundary documented in SENSAI.md
- [x] Sentiment-drop flag with configurable threshold
- [x] Proof: superseded commitment (acme-sow → acme-sow-v2), struck ledger row, annotated source

Report: `tasks/reports/p2-client-notes.md`

---

## P3 — CEO HUD ✓ COMPLETE (commit `2e74008`)

Goal: `/sensai-brief` renders all 5 sections; idempotent re-runs; empty-wiki safe.

- [x] Built `/sensai-brief` as gstack-style role skill
- [x] Preamble tier 1
- [x] Reads wiki/index.md; selects pages by frontmatter
- [x] 7-level priority ranking
- [x] 5 sections rendered: Decide Today, At Risk, Client Pulse, Handled, Signal In
- [x] Idempotency: update-in-place + 1 log.md entry per day
- [x] Empty-wiki: graceful "no signal yet"
- [x] AskUserQuestion next-actions with 2–4 options
- [x] Sample today.md rendered from Acme state

Report: `tasks/reports/p3-hud.md`

---

## P4 — Exec Assistant ✓ COMPLETE (commit `f7335b3`)

Goal: Zero external sends without logged approval; Handled section populated; injection defenses active.

- [x] Built `/sensai-assist` as gstack-style role skill
- [x] 6 capabilities with explicit gates
- [x] Approval gate: AskUserQuestion for all gated actions; resolution written to log.md
- [x] Injection defenses: canary check; BLOCK → log + report; no partial send
- [x] HUD Handled section reads assist entries from log.md
- [x] Proof: demo-request ingest → approved follow-up draft → log.md audit trail

Report: `tasks/reports/p4-exec-assistant.md`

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
