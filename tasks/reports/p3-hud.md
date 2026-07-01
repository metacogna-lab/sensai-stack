# P3 Report — CEO Heads-Up Display

**Phase:** P3 — CEO HUD
**Branch:** `rename/gstack-to-sensai`
**Commit:** `2e74008`
**Date:** 2026-07-02
**Status:** COMPLETE ✓

---

## What was done

### 1. `/sensai-brief` skill

Created `sensai-brief/SKILL.md.tmpl` — a gstack-style role skill that compiles the CEO brief from wiki state.

**Skill metadata:**
- `name: sensai-brief` (invoked as `/sensai-brief` in Claude Code)
- `preamble-tier: 1` — lightweight, no external calls
- Triggers: "morning brief", "sensai brief", "hud", "daily brief", "what's on today"

**5-step render procedure:**
1. Empty-wiki check — if `wiki/` missing or empty, print "No signal yet" and stop
2. Read `wiki/index.md` + `wiki/log.md` (last 15 entries)
3. Collect active pages (status=active, contradiction≠none, due within 14 days, sentiment_flag=drop)
4. Build priority queue (7-level ranking: HARD contradictions → open decisions → overdue → due ≤3 days → sentiment drops → due ≤14 days → stale clients)
5. Render `wiki/hud/today.md` with 5 sections

### 2. Five sections

| Section | Source | Empty placeholder |
|---------|--------|------------------|
| Decide Today | decision pages + HARD contradictions + due-today commitments | "No open decisions today." |
| At Risk | overdue commitments + sentiment_flag=drop | "Nothing at risk today." |
| Client Pulse | all client pages with status=active | "No active clients tracked." |
| Handled | log.md entries (type=assist, last 24h) | "No Exec Assistant actions in the last 24 hours." |
| Signal In | log.md ingest entries (last 7 days) | "No recent ingests." |

### 3. Idempotency contract

- Re-run on same day: overwrite `today.md` in-place (never append, never delete)
- Exactly 1 `log.md` entry per generation per day
- Each section shows empty placeholder text when no data — no section is omitted

### 4. Sample HUD rendered

`wiki/hud/today.md` rendered from current Acme wiki state:
- **At Risk:** SOW extended (original deadline missed), references due in 3 days
- **Client Pulse:** Acme — 3 waiting-on items, last touch 2026-07-02
- **Signal In:** 2 ingest events (SOW update + intro call)

### 5. SENSAI.md HUD section

Added `## HUD / CEO Brief (PRD §6)` to SENSAI.md with invocation instructions, 5-section spec, idempotency rules, and citation requirements.

---

## Acceptance criteria

- [x] `/sensai-brief` skill exists and was generated via `bun run gen:skill-docs`
- [x] Skill runs sensai preamble first
- [x] 5 sections defined with source spec and empty-section placeholders
- [x] Idempotency: re-run = update-in-place + 1 log.md entry
- [x] Empty-wiki case: graceful "no signal yet", no error, no empty file
- [x] Priority ranking defined (7 levels)
- [x] AskUserQuestion next-actions offered after render
- [x] Citation requirement: every claim links to a wiki page
- [x] Sample `wiki/hud/today.md` rendered from current Acme state
- [x] SENSAI.md updated with HUD spec
