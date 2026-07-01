# Workflow: Weekly Review

Once a week — Friday afternoon or Monday morning — do a structured review of the
full pipeline. This is the cadence that keeps the wiki accurate and surfaces
drift before it becomes a problem.

---

## Recommended cadence

| Timing | Duration | Purpose |
|--------|----------|---------|
| Friday 4pm | 20 min | Close out the week; resolve loose ends |
| Monday 8am | 15 min | Confirm brief is current; plan the week |

Either works. Pick one and make it a habit.

---

## Step 1 — Generate a fresh brief

```
/sensai-brief
```

Or let the cron handle it and open `wiki/hud/today.md`.

---

## Step 2 — Client pass

For each active client in Client Pulse:

```
/sensai-query
Full review of Acme
```

Check:
- Is the Snapshot still accurate? (pipeline stage, budget, decision date)
- Are all Waiting On items still open, or have some been resolved without ingest?
- Any Open Threads that have been resolved verbally but not documented?
- Is sentiment still accurate?

If anything is stale, create a note and ingest it:

```bash
# raw/clients/acme/2026-07-11-weekly-sync.md
---
type: raw
source: note
date: 2026-07-11
client: acme
---

Decision date pushed to Aug 31. Jane confirmed budget is still $200k.
Security sign-off moving — IT team reviewed, final approval next week.
```

```
/sensai-ingest
```

---

## Step 3 — Commitment audit

```
/sensai-query
What commitments are overdue?
What's due next week?
```

For each overdue commitment:
- **Still relevant?** Mark done or note the delay and update the due date.
- **Superseded?** Mark superseded and link the replacement.
- **Blocked?** Add an Open Thread on the client page via ingest.

---

## Step 4 — Decision sweep

```
/sensai-query
What decisions are open?
```

For each open decision:
- Is it still unresolved, or has a choice been made verbally?
- Does it have a deadline? Add a commitment if not.
- Any new information that changes the options?

---

## Step 5 — People freshness

For people you interacted with this week who aren't yet in the wiki, or whose
role/status has changed:

```bash
# wiki/people/sarah-kim.md (new contact)
---
type: person
title: Sarah Kim
role: VP Operations
org: Nova Systems
status: active
sources: []
tags: [nova-systems]
updated: 2026-07-11
---

Introduced by Marcus Webb. Owns the operational budget for the modernization project.
```

---

## Step 6 — Lint

Run a full lint to catch any broken wikilinks or missing frontmatter introduced
during the week:

```bash
bin/sensai-wiki-lint --scope full
```

Fix any issues it surfaces before finishing.

---

## Step 7 — Archive stale clients

If a client has been silent for 60+ days and the deal is clearly dead:

```yaml
# wiki/clients/old-prospect.md
---
status: archived
sentiment: neutral
---
```

Archived clients disappear from Client Pulse but remain in the wiki.

---

## Weekly review checklist

```
[ ] Brief generated
[ ] All active clients reviewed — Snapshots current
[ ] Waiting On lists accurate (no ghost items)
[ ] Overdue commitments resolved or rescheduled
[ ] Open decisions have owners and deadlines
[ ] New contacts added to wiki/people/
[ ] Full lint passes (bin/sensai-wiki-lint --scope full)
[ ] Stale clients archived
```

---

## Related workflows

- [morning-brief.md](./morning-brief.md) — daily version of this review
- [client-review.md](./client-review.md) — deep dive per client
- [commitment-tracking.md](./commitment-tracking.md) — resolve overdue items
- [log-decision.md](./log-decision.md) — close out open decisions
