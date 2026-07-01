# External Connectors

Sensai Stack is designed for local-first, privacy-preserving operation. External
connectors normalize data from outside systems into `raw/` markdown files — after
that, the standard ingest pipeline handles everything. No connector ever writes
directly to `wiki/`.

---

## Architecture

```
External system → Connector → raw/<type>/YYYY-MM-DD-slug.md → /sensai-ingest → wiki/
```

The connector handles auth and format. The raw file is the privacy boundary —
sensitive content stays local after it lands there.

---

## Email

### Manual import (built-in)

`bin/sensai-email-import` converts a `.eml` file or piped email text to raw markdown.
No credentials. No network calls. You control what enters the pipeline.

```bash
# Single email
bin/sensai-email-import < ~/Downloads/acme-sow-revision.eml

# Route to a client folder
bin/sensai-email-import --out raw/clients/acme/ < email.eml

# Batch
for f in ~/Downloads/acme-thread/*.eml; do
  bin/sensai-email-import --out raw/clients/acme/ < "$f"
done
```

Output: `raw/email/YYYY-MM-DD-{subject-slug}.md`

See [ingest-email.md](./ingest-email.md) for the full workflow.

### Automated import via mail rule

To auto-import emails matching a rule (e.g., all email from `@acme.com`):

1. In Apple Mail or Fastmail, create a rule: when sender matches `@acme.com`,
   run the script `/path/to/sensai-email-rule.sh`.

2. The script:
   ```bash
   #!/bin/bash
   # sensai-email-rule.sh — called by mail client with message on stdin
   ~/.claude/skills/sensai/bin/sensai-email-import \
     --out ~/.sensai/wiki/raw/email/ >> ~/.sensai/import.log 2>&1
   ```

3. After import, run `/sensai-ingest` in your next Claude Code session.
   Or enable the daily cron (see [configuration.md](./configuration.md)) which
   picks up new raw files automatically.

### Future: IMAP daemon

A persistent IMAP daemon (planned) will watch a mailbox and auto-import on arrival.
Until then, use the mail rule approach or manual import.

---

## Calendar

### Manual import

Export events as `.ics` from Google Calendar, Apple Calendar, or Outlook.
Place in `raw/calendar/`:

```
raw/calendar/2026-07-14-acme-qbr.ics
```

Frontmatter is added by the ingest pipeline when it detects `.ics` files.

### Creating calendar events via exec assistant

The exec assistant can propose calendar events — for example, scheduling a follow-up
call after a commitment is created. These require CEO approval before the event is
written. See [exec-assistant.md](./exec-assistant.md) for the approval flow.

Google Calendar integration (write) requires OAuth setup:

```bash
bin/sensai-config set calendar.provider google
bin/sensai-config set calendar.oauth_flow device  # device-code flow, no browser required
```

Then authorize when first prompted.

---

## CRM

### Manual export (Salesforce, HubSpot, Pipedrive)

Export a contact or opportunity record as CSV or JSON and place it in:

```
raw/crm/2026-07-10-acme-opportunity.json
```

The ingest pipeline auto-detects CRM exports and maps standard fields
(`Account Name`, `Stage`, `Amount`, `Close Date`, `Owner`) to client and
commitment frontmatter.

### HubSpot connector (planned)

A HubSpot connector script (`bin/sensai-hubspot-import`) is planned to pull
deal records directly. Until then, use CSV export.

---

## Documents (Google Docs, Notion, Dropbox Paper)

Export as Markdown or plain text and drop into `raw/docs/`:

```
raw/docs/2026-07-10-acme-sow-draft.md
raw/docs/2026-07-08-nova-product-requirements.md
```

For Google Docs, use the "Download → Plain text (.txt)" option, rename to `.md`,
and add frontmatter:

```yaml
---
type: raw
source: doc
date: 2026-07-10
client: acme
---
```

Then ingest.

---

## Meeting recorders (Otter.ai, Fireflies, Grain)

These services produce transcripts. Export as plain text or `.txt`, place in
`raw/transcripts/`, and ingest.

```bash
# After downloading from Otter.ai
cp ~/Downloads/acme-qbr-transcript.txt raw/clients/acme/2026-07-10-qbr.md
# Add frontmatter manually, then:
/sensai-ingest
```

A script to normalize Fireflies JSON exports (`bin/sensai-fireflies-import`) is
planned.

---

## Connector development guide

To add a new connector:

1. **Write a normalize script** in `bin/sensai-{source}-import`. Convention:
   - Reads from stdin or a file argument
   - Writes one raw markdown file per record
   - Frontmatter must include: `type: raw`, `source: {name}`, `date: YYYY-MM-DD`
   - Exit 0 on success, exit 1 with error message to stderr on failure
   - Zero network calls after the initial auth handshake
   - Never write to `wiki/` directly

2. **Place output in `raw/{source}/`** or let the caller specify `--out`.

3. **Document in this file** and in `raw/connectors/{source}/README.md`.

4. **Test with a fixture**:
   ```bash
   echo "test input" | bin/sensai-{source}-import
   # Verify output file has correct frontmatter
   ```

---

## Privacy rules for all connectors

- Raw files contain original content — they never leave the local machine.
- Cloud synthesis is explicit: the agent announces what it will send to the LLM
  before processing, and you can cancel.
- `redact: true` fields in raw frontmatter are stripped before any cloud model sees
  the page.
- Attachments, images, and binary content are dropped at import time.
- Connector scripts must not log or transmit any content from the imported data.
