# Workflow: Ingest a Meeting Transcript

Use this after any call — discovery, demo, QBR, negotiation. The agent reads the
raw transcript and updates 10–15 wiki pages: the client page, affected commitments,
relevant people, open decisions, and the index.

---

## Before you start

Drop the transcript into `raw/`:

```
raw/clients/acme/2026-07-10-qbr.md
raw/transcripts/2026-07-10-nova-discovery.md
```

Frontmatter is required on every raw file:

```yaml
---
type: raw
source: transcript
date: 2026-07-10
client: acme          # or nova-systems, etc.
participants: [jane-doe, alex-founder]
---

[transcript body here]
```

If you recorded the call, paste the transcript text into the body. Plain text or
timestamped format — the agent handles both.

---

## Trigger

```
/sensai-ingest
```

Or:

```
ingest this transcript
process raw/clients/acme/2026-07-10-qbr.md
```

---

## What the agent does

1. **Validates** the file — checks frontmatter, detects source type.
2. **Injection check** — scans for prompt-injection patterns. BLOCK if detected.
3. **Plans 10–15 pages** — identifies which wiki pages to create or update.
4. **Contradiction check** — compares new claims against existing wiki. Surfaces soft
   contradictions as notes; HARD contradictions pause ingest and ask you to resolve.
5. **Writes pages** — synthesizes (never copies verbatim from raw), cross-links.
6. **Updates index + overview** — keeps navigation current.
7. **Runs commit gate** — `bin/sensai-wiki-gate` exits 1 if any page has
   `Status: Unresolved` or missing required frontmatter.
8. **Offers next actions** — suggests follow-up draft, commitment creation, etc.

---

## Handling a HARD contradiction

When the agent detects a HARD contradiction (e.g., new transcript says "budget is
$50k" but wiki says "confirmed $200k budget"), it pauses:

```
HARD contradiction detected in wiki/clients/acme.md:
  Current:  "confirmed $200k budget"
  New info: "budget is $50k"

How should I proceed?
  A) Accept new information (update wiki, annotate old)
  B) Keep existing (flag new info as unconfirmed)
  C) Surface as open thread pending clarification
```

Pick an option. The agent logs the resolution and continues.

---

## Pages typically updated

| Page | What changes |
|------|-------------|
| `wiki/clients/<slug>.md` | Snapshot, Waiting On, Commitments Ledger, Sentiment, Open Threads, History |
| `wiki/people/<name>.md` | Role, influence notes, last-seen date |
| `wiki/commitments/<slug>.md` | New promises; supersede old if replaced |
| `wiki/decisions/<slug>.md` | New decision opened, or existing one updated |
| `wiki/index.md` | Updated counts, last-touch date |
| `wiki/log.md` | Ingest entry appended |

---

## Privacy

Raw transcript text never leaves local disk. The agent synthesizes — it extracts
intent, commitments, and signals, and writes those to wiki pages. No verbatim
quotes from raw material appear in wiki pages.

Fields marked `redact: true` in frontmatter are stripped before any cloud model
sees the page.

---

## Related workflows

- [ingest-email.md](./ingest-email.md) — same pipeline, email source
- [commitment-tracking.md](./commitment-tracking.md) — manage promises extracted
- [log-decision.md](./log-decision.md) — document decisions surfaced in the call
- [morning-brief.md](./morning-brief.md) — see the ingest in Signal In next morning
