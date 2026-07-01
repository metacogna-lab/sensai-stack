# P2 Report — Client Notes

**Phase:** P2 — Client Notes
**Branch:** `rename/gstack-to-sensai`
**Commit:** `e4a6481`
**Date:** 2026-07-02
**Status:** COMPLETE ✓

---

## What was done

### 1. Client Notes spec in SENSAI.md

Added `## Client Notes (PRD §7)` section with:
- 7-section page structure (Snapshot, Waiting On, Commitments Ledger, Sentiment & Signals, Open Threads, People, History)
- Ingest → Client Notes flow (8-step procedure)
- Superseded commitment rules: never delete, annotate, add `superseded_by:` frontmatter
- Overdue commitment definition: `due < today` and `status: open`
- Sentiment drop flag: any negative shift triggers `sentiment_flag: drop`; threshold configurable per-client via `sentiment_drop_threshold` frontmatter
- Privacy boundary: raw/ stays local; cloud synthesis explicit + logged; `redact: true` fields stripped from export

### 2. Ingest proof — superseded commitment

Raw source added: `raw/clients/acme/2026-07-02-sow-deadline-update.md`  
Content: Email from John Roe (VP Engineering) requesting SOW deadline extension to 2026-07-10 because CFO is traveling until July 9th.

**Pages updated (4):**

| Page | Change |
|------|--------|
| `wiki/commitments/acme-sow.md` | status: superseded; superseded_by: acme-sow-v2; annotated with reason + source |
| `wiki/commitments/acme-sow-v2.md` | NEW — active commitment, due 2026-07-10, supersedes acme-sow |
| `wiki/clients/acme.md` | Full 7-section structure; ledger shows struck superseded row; CFO Sarah as new stakeholder; updated Waiting On list |
| `wiki/index.md` | Superseded row marked; new acme-sow-v2 added |

### 3. Ledger superseded-row format

In `wiki/clients/acme.md`:
```
| ~~Send revised SOW (original)~~ | 2026-07-01 | ceo | ~~2026-07-03~~ | superseded → [[commitments/acme-sow-v2]] |
| Send revised SOW (extended) | 2026-07-02 | ceo | 2026-07-10 | open |
```

The original row is struck through inline, with a wikilink to the replacement. The original commitment file is preserved at `wiki/commitments/acme-sow.md` with full history.

### 4. Sentiment unchanged (correct behavior)

The extension was logistical (CFO travel) — not a cold signal. Sentiment remained `positive`, `sentiment_flag: none`. The log entry notes this explicitly to document the reasoning.

---

## Acceptance criteria

- [x] 7-section client page structure implemented and documented
- [x] Ingest → Client Notes flow defined in SENSAI.md
- [x] Superseded commitment: original preserved, annotated, superseded_by wikilink added
- [x] Replacement commitment created with correct frontmatter
- [x] Commitments Ledger shows struck superseded row inline
- [x] Privacy boundary defined in SENSAI.md
- [x] Sentiment-drop flag documented (configurable threshold)
- [x] Commit gate clean (exit 0)
- [x] log.md updated with ingest metadata
