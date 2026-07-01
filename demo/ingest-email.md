# Workflow: Ingest an Email

Emails — introductions, follow-ups, SOW revisions, procurement responses — carry
commitments and signals the wiki needs to know about. This workflow normalizes an
email to a raw markdown file and ingests it.

---

## Step 1 — Import the email

### From a saved .eml file

```bash
bin/sensai-email-import < path/to/email.eml
```

### Pipe from your mail client export

Most mail clients let you "Save as .eml" or pipe to stdin. For example, from Apple Mail:

```bash
# Drag the .eml from Mail to Terminal, or:
cat ~/Downloads/jane-sow-revision.eml | bin/sensai-email-import
```

### Route to a specific client folder

```bash
bin/sensai-email-import --out raw/clients/acme/ < email.eml
```

Default output: `raw/email/YYYY-MM-DD-{subject-slug}.md`

---

## What the importer produces

```markdown
---
type: raw
source: email
date: 2026-07-10
from: jane.doe@acme.com
to: [alex@yourcompany.com]
subject: Revised SOW — ready for review
---

Hi Alex,

Attached is the revised SOW with the updated payment schedule...
```

Attachments are stripped. Only the plain text body is kept. No network calls —
everything stays local.

---

## Step 2 — Ingest into the wiki

```
/sensai-ingest
```

The agent detects `source: email` from the frontmatter and routes to the email
ingest path. It extracts:

- New or updated commitments (e.g., "SOW ready for review by Friday")
- Sentiment signals (urgency, tone shifts)
- Named stakeholders (adds/updates people pages)
- Open threads or unresolved questions

---

## Common email types and what the agent looks for

| Email type | Agent extracts |
|-----------|---------------|
| SOW / contract revision | Commitment updates, supersedes old SOW commitment |
| Introduction | New person page, org relationship |
| Follow-up / chase | Overdue commitment signal, sentiment note |
| Meeting request | Calendar item (requires `/sensai-assist` for action) |
| Procurement / legal | Decision page if choice required, open thread if blocked |
| Out-of-office | Stale contact note on person page |

---

## Bulk import

To import a batch of saved emails:

```bash
for f in ~/Downloads/acme-thread/*.eml; do
  bin/sensai-email-import --out raw/clients/acme/ < "$f"
done
/sensai-ingest
```

The agent processes all new files in the raw/ directory since the last ingest.

---

## Privacy

The import script writes locally only. No email credentials are touched — you
export the email yourself and pipe it in. The agent sees the plain text body;
attachments are dropped at import time.

---

## Related workflows

- [ingest-transcript.md](./ingest-transcript.md) — same pipeline, transcript source
- [exec-assistant.md](./exec-assistant.md) — draft a reply after ingest
- [commitment-tracking.md](./commitment-tracking.md) — manage promises in the email
- [external-connectors.md](./external-connectors.md) — automate import with a mail rule
