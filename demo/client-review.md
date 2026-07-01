# Workflow: Client Review

A deep-dive into a single client — their current state, open items, sentiment,
people, and full history. Use this before a call, for a board update, or when
something feels off with an account.

---

## Trigger

```
/sensai-query
Tell me everything about Acme.
Give me a full review of Nova Systems before my call tomorrow.
What's the state of the Acme deal?
```

---

## The seven-section client page

Every client page (`wiki/clients/<slug>.md`) has this structure:

### 1. Snapshot
One paragraph: what they do, where they are in the pipeline, confirmed budget,
decision date. Updated on every ingest.

```
Acme Corp is a 500-person logistics firm evaluating infrastructure modernization.
Pipeline stage: proposal. Budget: $200k confirmed. Decision date: 2026-07-31.
```

### 2. Waiting On
Task list of open actions — with owner and due date on every item.

```
- [ ] Revised SOW (us → them) — ceo, due 2026-07-14
- [ ] IT security review sign-off (them → us) — acme-it, no date
- [ ] Demo scheduling (them → us) — jane-doe, due 2026-07-08
```

### 3. Commitments Ledger
Full table of promises made, past and present. Superseded rows stay in the table —
they are the audit trail.

| Promise | Made | Owner | Due | Status |
|---------|------|-------|-----|--------|
| Send revised SOW | 2026-07-01 | ceo | 2026-07-14 | open |
| Intro to VP Eng | 2026-07-01 | ceo | 2026-07-07 | done |
| Original SOW | 2026-06-20 | ceo | 2026-06-30 | superseded |

### 4. Sentiment & Signals
Trend (`positive|neutral|negative`) plus evidence from recent ingests. If a drop
is detected in a single ingest, `sentiment_flag: drop` is set in frontmatter and
At Risk appears in the next HUD.

```
Sentiment: positive (stable)
Evidence: Jane confirmed budget in 07-02 email; responsive, short reply cycles.
```

### 5. Open Threads
Unresolved questions or blockers. Each line cites a raw source (via frontmatter
`sources:` — not inline body text).

```
- Security sign-off process unclear — who owns it on Acme's side?
- Payment schedule in revised SOW: net-30 or net-60? Conflicting signals.
```

### 6. People
Wikilinked stakeholders with role and influence note.

```
- [[people/jane-doe]] — Champion, day-to-day contact, strong advocate
- [[people/john-roe]] — Economic buyer (CFO), limited availability
```

### 7. History
Append-only log, newest entry at top. Every entry cites its raw source. Never
edit or delete history entries.

```
## 2026-07-02 — Demo request email
Jane requested a product demo for 2026-07-08. Revised SOW to follow.

## 2026-07-01 — Intro call
First contact. Budget confirmed. IT security review required before sign.
```

---

## Updating a client page

Client pages are updated automatically during ingest. If you need to update
something outside of an ingest (e.g., a verbal update from a call you didn't
record), create a raw note:

```bash
# raw/clients/acme/2026-07-10-verbal-note.md
---
type: raw
source: note
date: 2026-07-10
client: acme
---

Verbal: Jane said decision extended to Aug 15. Budget unchanged.
```

Then ingest it.

---

## Sentiment drop alert

When sentiment drops from `positive` to `neutral` or worse in one ingest, the
agent sets `sentiment_flag: drop` and the client appears in **At Risk** in the
next HUD. To clear the flag after investigating:

```
Clear sentiment flag for Acme — drop explained by contract review delay, not churn risk
```

---

## Pre-call prep

```
/sensai-assist
Meeting prep for Acme call tomorrow
```

The exec assistant reads the client page and produces a one-page brief: context,
open items, suggested talking points, commitments to reference. No external calls.

---

## Related workflows

- [morning-brief.md](./morning-brief.md) — Client Pulse in the HUD
- [ingest-transcript.md](./ingest-transcript.md) — update client from a call
- [commitment-tracking.md](./commitment-tracking.md) — manage ledger items
- [exec-assistant.md](./exec-assistant.md) — pre-call prep, follow-up drafts
- [query-wiki.md](./query-wiki.md) — ad-hoc client queries
