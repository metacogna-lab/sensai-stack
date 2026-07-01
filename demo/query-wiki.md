# Workflow: Query the Wiki

Ask any question about your clients, commitments, or decisions. The agent reads
the wiki — never raw/ — and answers with cited wikilinks so you can drill in.

---

## Trigger

```
/sensai-query
```

Or just ask naturally:

```
What's the status with Acme?
What commitments are due this week?
Who do we know at Nova Systems?
What was the decision on the vendor selection?
What open threads do we have with Acme?
```

---

## How the agent answers

1. **Reads `wiki/index.md`** — gets a map of all clients, commitments, people, decisions.
2. **Identifies relevant pages** — based on your question.
3. **Drills in** — reads the specific pages (client, commitments, people, decisions).
4. **Answers with citations** — every claim is linked to the wiki page it came from.
5. **Offers to file the answer** — if the answer is reusable (e.g., "infrastructure
   modernization market overview"), it asks if you want it written as a `concept` page.

---

## Example queries and what you get back

### "What's the status with Acme?"

```
Acme Corp [[wiki/clients/acme]] is active, sentiment positive.
Open commitments: revised SOW due 2026-07-10 [[wiki/commitments/acme-sow-v2]].
Waiting on: demo scheduling from Jane Doe [[wiki/people/jane-doe]].
Last touch: 2026-07-02 (demo request email).
```

### "What commitments are overdue?"

```
2 overdue commitments:
- Nova product deck [[wiki/commitments/nova-deck]] — due 2026-07-07, owner: ceo
- Partnership intro email [[wiki/commitments/intro-email]] — due 2026-07-05, owner: ceo
```

### "Who do we know at Nova Systems?"

```
2 people at Nova Systems [[wiki/clients/nova-systems]]:
- Marcus Webb [[wiki/people/marcus-webb]] — VP Engineering, champion
- Priya Sen [[wiki/people/priya-sen]] — CTO, economic buyer
```

---

## When the wiki doesn't have the answer

If the information isn't in the wiki yet:

```
I don't have budget information for Nova Systems in the wiki.
The most recent ingest was 2026-07-01 (intro call).

Suggest: ingest the latest call or email with budget details,
then re-run this query.
```

The agent will not reach into raw/ to answer — if it's not compiled into the wiki,
it tells you what to ingest.

---

## Filing answers back to the wiki

For reusable answers (market overviews, product comparisons, strategy notes), the
agent asks:

```
This answer covers infrastructure modernization market dynamics.
File it as a concept page at wiki/concepts/infra-modernization-market.md?
  A) Yes, write it
  B) No, just answer
```

This builds a knowledge base over time without manual page creation.

---

## People relationship queries (with gbrain)

If gbrain is installed, relationship queries span across org graphs:

```
Who do we know that could intro us to the CFO at Acme?
Find a path from me to someone in Acme's procurement team.
Who do we know in logistics?
```

gbrain does graph traversal; the agent cites the result with wikilinks. Without
gbrain, these queries use `wiki/index.md` and people pages directly.

---

## Related workflows

- [morning-brief.md](./morning-brief.md) — structured daily summary (push, not pull)
- [client-review.md](./client-review.md) — deep dive into a single client
- [log-decision.md](./log-decision.md) — document a decision surfaced by a query
