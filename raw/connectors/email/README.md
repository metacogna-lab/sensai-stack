# Email Connector

Converts `.eml` files or piped email text into normalized SenSai raw markdown.

## Usage

```bash
# From a .eml file
bin/sensai-email-import < path/to/email.eml

# Pipe from mail client export or stdin
cat email.eml | bin/sensai-email-import

# Specify output directory (default: raw/email/)
bin/sensai-email-import --out raw/clients/acme/ < email.eml
```

## Output format

Each email becomes a file at `raw/email/YYYY-MM-DD-{subject-slug}.md` (or the path
specified with `--out`) with this structure:

```markdown
---
type: raw
source: email
date: YYYY-MM-DD
from: sender@example.com
to: [recipient@example.com]
subject: Subject line here
---

Email body text here.
```

## Then ingest

```
/sensai-ingest
```

The agent picks up the new file in `raw/email/` and compiles it into the wiki.

## Privacy

This script never sends anything. It reads stdin or a file, normalizes to markdown,
and writes locally. No network calls. No auth required.

Attachments are stripped — only the plain text body is kept.
