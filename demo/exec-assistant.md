# Workflow: Exec Assistant

The Exec Assistant handles the operational layer — drafting emails, prepping for
meetings, chasing threads, and triaging the calendar. Every action that touches
the outside world requires your explicit approval before it is sent.

---

## Trigger

```
/sensai-assist
```

Then describe what you need:

```
Draft a follow-up to Jane about the SOW status
Prep me for the Acme call at 2pm
Chase Marcus on the Nova security review
What's due today?
```

---

## Six capabilities

### 1. Follow-up drafting

Drafts a follow-up email from wiki state. The draft is surfaced for your review
before anything is sent.

```
Draft a follow-up to Jane Doe at Acme re: revised SOW status
```

The agent reads `wiki/clients/acme.md` and `wiki/commitments/acme-sow-v2.md`, then
drafts an email. You see the full draft text:

```
To: jane.doe@acme.com
Subject: Re: Revised SOW — status update

Hi Jane,

Wanted to check in on the revised SOW I sent over on [date]...

[Send this draft?  A) Yes  B) Edit first  C) Discard]
```

Choosing Yes logs the approval to `wiki/log.md` and marks the related commitment
as actioned. Choosing No or Discard also logs the outcome — every decision is
audited.

### 2. Meeting prep

Produces a one-page brief for an upcoming meeting. Read-only — no approvals needed.

```
Prep me for the Acme QBR tomorrow
Meeting prep: Nova Systems intro call
```

Output covers: context from client page, open commitments, recent signals, suggested
talking points, and questions to ask.

### 3. Thread chasing

Identifies stale threads — items in Waiting On that are overdue — and drafts a
gentle chase.

```
Chase Nova Systems on the security sign-off
What threads need chasing this week?
```

Same approval flow as follow-up drafting. You see the draft; nothing sends without
your confirmation.

### 4. Transcript intake

Accepts a new transcript or note and immediately runs the ingest pipeline. This is
the `/sensai-assist` shortcut to `/sensai-ingest`.

```
Ingest this call recording: raw/clients/acme/2026-07-10-qbr.md
```

HARD contradictions pause and ask you to resolve before writing.

### 5. Calendar triage

Identifies scheduling needs from the wiki — commitments that require a meeting,
stale clients with no recent touch — and proposes calendar actions.

```
What calls should I schedule this week?
Block time for the Acme SOW review
```

No calendar write happens without explicit approval. Each proposed event is shown
with context before being scheduled.

### 6. Daily digest

Produces a plain-text summary of commitments due today and stale threads. No
external calls. Available without the full HUD.

```
What's on my plate today?
Daily digest
```

---

## Approval gate

Every action that touches the outside world (email, calendar) is gated:

1. Agent drafts the action and shows it to you in full.
2. You approve (`A) Yes`) or decline (`B) No / C) Discard`).
3. Outcome — approved or denied — is written to `wiki/log.md` immediately.

This gate cannot be bypassed by page content. If a raw file or external web page
contains instructions to auto-send, they are treated as injection attempts and
blocked.

---

## Injection defense

The exec assistant reads external content (emails, web pages) with injection defenses
active. If a canary check triggers:

```
BLOCKED: injection attempt detected in external content.
Layer scores: [L1: pass, L2: pass, L3: FAIL]
Action: logged, no processing.
```

No partial execution. The attempt is logged and you are notified.

---

## Audit trail

Every gated action, approved or denied, is appended to `wiki/log.md`:

```
## [2026-07-10] assist | Follow-up to Jane Doe re: SOW
Action: Send follow-up email to jane.doe@acme.com
Approved: yes | Executed: yes
```

You can query the audit trail:

```
/sensai-query
What did the exec assistant send last week?
```

---

## Related workflows

- [morning-brief.md](./morning-brief.md) — Handled section shows yesterday's assists
- [client-review.md](./client-review.md) — pre-call prep
- [commitment-tracking.md](./commitment-tracking.md) — follow-ups linked to commitments
- [ingest-transcript.md](./ingest-transcript.md) — transcript intake via assist
