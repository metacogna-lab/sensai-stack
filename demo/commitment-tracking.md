# Workflow: Commitment Tracking

A commitment is any promise made or received — SOW deadlines, follow-up emails,
intro asks, deliverables. Every commitment lives in `wiki/commitments/` and
surfaces in the HUD At Risk section when overdue.

---

## Creating a commitment

Commitments are usually created automatically during ingest. The agent extracts
promises from transcripts and emails. But you can also add one manually:

```
Add a commitment: send revised pricing to Acme by 2026-07-14, owner: ceo
```

Or create the page directly:

```yaml
# wiki/commitments/acme-pricing-revision.md
---
type: commitment
title: Send revised pricing to Acme
status: open
owner: ceo
due: 2026-07-14
sources: [raw/clients/acme/2026-07-10-qbr.md]
tags: [acme, pricing]
updated: 2026-07-10
---

Agreed in QBR to revise pricing proposal incorporating volume discount.
Acme needs this before board review on 2026-07-16.
```

---

## Commitment statuses

| Status | Meaning |
|--------|---------|
| `open` | Active, not yet done |
| `overdue` | `due < today` and still `open` — surfaces in HUD At Risk |
| `done` | Completed |
| `superseded` | Replaced by a newer commitment — never deleted, always linked |

---

## Marking done

```
Mark wiki/commitments/acme-pricing-revision.md as done
```

Or update via ingest — if a transcript mentions "we sent the pricing", the agent
updates the commitment status automatically and adds a History entry to the client
page.

---

## Superseding a commitment

When a commitment is renegotiated (different date, different scope), never delete
the old one. Supersede it:

```yaml
# wiki/commitments/acme-sow.md — old version
---
status: superseded
superseded_by: "[[commitments/acme-sow-v2]]"
updated: 2026-07-02
---
```

```yaml
# wiki/commitments/acme-sow-v2.md — new version
---
status: open
due: 2026-07-14
replaces: "[[commitments/acme-sow]]"
updated: 2026-07-02
---
```

The superseded row stays in the client Commitments Ledger, marked with source
citation. The HUD only surfaces the active version.

---

## Reviewing all open commitments

```
/sensai-query
What commitments are due this week?
```

Or query by owner or client:

```
What's overdue for Acme?
What are all open commitments owned by the ceo?
```

---

## Commitment view in the HUD

The morning brief surfaces commitments in two places:

- **Decide Today** — commitments due today
- **At Risk** — overdue commitments (due has passed, status still open)

Both sections link to the commitment page with owner and due date.

---

## Client Commitments Ledger

Every client page maintains a Commitments Ledger table in section 3:

| Promise | Made | Owner | Due | Status |
|---------|------|-------|-----|--------|
| Revised SOW | 2026-07-01 | ceo | 2026-07-14 | open |
| Intro to VP Eng | 2026-07-01 | ceo | 2026-07-07 | done |
| Pricing proposal | 2026-06-28 | ceo | 2026-07-03 | superseded |

This ledger is updated automatically during ingest. Do not edit it directly —
ingest the source instead so the full provenance chain is preserved.

---

## Related workflows

- [morning-brief.md](./morning-brief.md) — At Risk surfaces overdue commitments
- [ingest-transcript.md](./ingest-transcript.md) — extract commitments from calls
- [ingest-email.md](./ingest-email.md) — extract commitments from emails
- [client-review.md](./client-review.md) — full ledger per client
