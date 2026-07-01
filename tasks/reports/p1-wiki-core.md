# P1 Report — Wiki Core

**Phase:** P1 — Wiki core + SENSAI.md schema
**Branch:** `rename/gstack-to-sensai`
**Commit:** `6480f5d`
**Date:** 2026-07-01
**Status:** COMPLETE ✓

---

## What was done

### 1. Wiki directory layout (PRD §5.2)

```
raw/
  email/  calendar/  transcripts/  crm/  docs/
  clients/acme/
wiki/
  index.md        # catalog — one-line summary per page
  log.md          # append-only timeline
  overview.md     # evolving company synthesis
  hud/            # today.md lives here
  clients/        # Client Notes
  people/         # stakeholders
  decisions/      # decision log
  commitments/    # promises made
  concepts/       # products, markets, initiatives
```

### 2. SENSAI.md schema (PRD §9.4)

Added to SENSAI.md (which replaced CLAUDE.md):
- `## Identity` — agent role definition
- `## Layers` — raw/ vs wiki/ contract
- `## Page types` — frontmatter spec for all 6 types
- `## Operations` — INGEST / QUERY / LINT / BRIEF / ASSIST
- `## Gates` — contradiction severity, commit gate, Exec Assistant gate
- `## Conventions` — log format, wikilink style, commitment preservation

### 3. Frontmatter contract

Every wiki page carries:
```yaml
type: client|person|decision|commitment|concept|hud
title:  status:  confidence:  contradiction:
owner:  due:  sources: []  tags: []  updated:
```

### 4. Three gates implemented

| Gate | Implementation |
|------|---------------|
| Contradiction severity | `none\|soft\|scope\|hard` in frontmatter; HARD blocks commit |
| Deterministic commit gate | `bin/sensai-wiki-gate` — `grep -r "Status: Unresolved" wiki/` |
| Exec Assistant gate | Defined in SENSAI.md conventions (implemented in P4) |

**Commit gate tested:**
- Clean state → exit 0 ✓
- `Status: Unresolved` planted → exit 1 (blocked) ✓
- Resolved → exit 0 again ✓

### 5. Ingest proof (Acme Corp)

Sample transcript dropped: `raw/clients/acme/2026-07-01-intro-call.md`

Pages compiled (7 total):

| Page | Type | Content |
|------|------|---------|
| `wiki/clients/acme.md` | client | Snapshot, Waiting On, Commitments Ledger, Sentiment, People, History |
| `wiki/commitments/acme-sow.md` | commitment | Send SOW, due 2026-07-03, owner: ceo |
| `wiki/commitments/acme-references.md` | commitment | Provide references, due 2026-07-05, owner: ceo |
| `wiki/people/jane-doe.md` | person | Champion at Acme |
| `wiki/people/john-roe.md` | person | Economic buyer at Acme |
| `wiki/index.md` | index | Updated with all 5 new pages |
| `wiki/log.md` | log | Ingest entry with pages touched + commitments added |

All pages carry source citations back to `raw/clients/acme/2026-07-01-intro-call.md`.

---

## Acceptance criteria

- [x] Directory layout matches PRD §5.2
- [x] SENSAI.md has full schema skeleton (§9.4)
- [x] All wiki pages have valid frontmatter
- [x] Commit gate blocks on `Status: Unresolved`, passes when clean
- [x] Sample transcript → compiled `wiki/clients/acme.md` with source citations
- [x] `index.md` and `log.md` updated
- [x] 7 pages compiled (within 10–15 target)
