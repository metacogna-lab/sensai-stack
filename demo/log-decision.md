# Workflow: Log a Decision

Business decisions — which vendor, which pricing model, which candidate, whether to
pursue a deal — need a record: what options were considered, who decided, what was
chosen, and why. Decision pages are the audit trail.

---

## When to create a decision page

- You're weighing two or more options and want to track them
- A decision was made in a meeting and should be documented
- You want to prevent relitigating a settled question
- A HARD contradiction surfaces from a new ingest (the agent opens a decision automatically)

---

## Creating a decision via ingest

If a transcript or email contains a decision-in-progress, the agent creates the
page during ingest. For example:

> "We're evaluating AWS and GCP for the new infrastructure — need to decide by end of month"

The agent creates:

```yaml
# wiki/decisions/2026-07-10-infra-cloud-selection.md
---
type: decision
title: Infrastructure cloud provider — AWS vs GCP
status: open
decided_by:
decided_on:
options: [AWS, GCP]
chosen:
rationale:
sources: [raw/clients/acme/2026-07-10-qbr.md]
tags: [infrastructure, acme]
updated: 2026-07-10
---

Acme is evaluating cloud providers for infrastructure modernization.
Decision required by end of July 2026.
```

---

## Creating a decision manually

```
Create a decision: whether to expand into APAC in Q4
Options: yes — hire BD lead now / no — wait for Series B / delay — revisit Q1
```

Or write the page directly:

```yaml
---
type: decision
title: APAC expansion timing
status: open
decided_by:
decided_on:
options: [expand-Q4, wait-series-b, delay-Q1]
chosen:
rationale:
sources: []
tags: [strategy, apac]
updated: 2026-07-10
---

Whether to begin APAC BD hiring in Q4 or defer until post-Series B.
Key factors: runway, BD lead availability, market timing.
```

---

## Closing a decision

When a decision is made, update via ingest (preferred) or directly:

```yaml
---
status: decided
decided_by: ceo
decided_on: 2026-07-14
chosen: wait-series-b
rationale: Current runway doesn't support a BD hire before Series B closes. Revisit in Q1 2027.
updated: 2026-07-14
---
```

Or trigger via natural language:

```
Close the APAC expansion decision — we decided to wait for Series B, rationale: runway
```

---

## Reversing a decision

If circumstances change and a decided decision is overturned:

```yaml
---
status: reversed
---
```

Add a `reversed_on:` and `reversal_rationale:` field. The original `decided_by` and
`decided_on` are preserved. Create a new decision page for the re-evaluation.

---

## Decision view in the HUD

Open decisions appear in **Decide Today** in the morning brief. The agent ranks
them by urgency (explicit deadline > linked commitment > age).

Decided and reversed decisions do not appear in the HUD — they are archived in
`wiki/decisions/` as a searchable record.

---

## Querying decisions

```
/sensai-query
What decisions are still open?
What was decided on the vendor selection?
Have we made any decisions about pricing?
```

---

## Related workflows

- [morning-brief.md](./morning-brief.md) — open decisions in Decide Today
- [ingest-transcript.md](./ingest-transcript.md) — decisions extracted from calls
- [query-wiki.md](./query-wiki.md) — retrieve past decisions
- [client-review.md](./client-review.md) — decisions linked to a specific client
