# Workflow: Morning Brief

Start every working day by generating the CEO HUD. This gives you a compiled,
cited snapshot of everything that needs attention — before you open email or Slack.

---

## Trigger

```
/sensai-brief
```

Or, if the cron is enabled, `wiki/hud/today.md` is already written by 7am and you
just open it.

---

## What the brief contains

| Section | What you're looking at |
|---------|----------------------|
| **Decide Today** | Open decisions + HARD contradictions + commitments due today, ranked by urgency |
| **At Risk** | Overdue commitments (`due < today`, `status: open`) + sentiment drops |
| **Client Pulse** | One row per active client: waiting-on items, last touch, suggested next action |
| **Handled** | Exec Assistant actions from the last 24 hours |
| **Signal In** | Ingest events from the last 7 days, newest first |

---

## Step-by-step

1. **Run the brief**
   ```
   /sensai-brief
   ```
   The agent reads `wiki/index.md`, drills into relevant pages, and writes `wiki/hud/today.md`.
   Running it again the same day regenerates in-place — one log entry per day.

2. **Review Decide Today first**
   Any item here blocks other work. If a HARD contradiction is listed, you must
   resolve it before the ingest that surfaced it is committed.

3. **Check At Risk**
   Overdue commitments and sentiment drops surface here. For each:
   - Is the commitment still relevant? Update or supersede it (`/sensai-ingest` with a note).
   - Is the sentiment drop explained? If not, schedule a call.

4. **Scan Client Pulse**
   Each row shows the client's last touch date and a suggested next action. If a
   client hasn't been touched in >7 days, the row flags it.

5. **Triage Signal In**
   New information ingested in the past week. Confirm you've acted on recent ingests.

---

## Output

- `wiki/hud/today.md` — written or refreshed
- `wiki/log.md` — one entry appended: `## [YYYY-MM-DD] brief | CEO HUD`

---

## Re-running

Safe to re-run at any point during the day. Pass `--force` from the cron to
regenerate even if a brief already exists:

```bash
bin/sensai-daily-brief --force
```

---

## Related workflows

- [ingest-transcript.md](./ingest-transcript.md) — add new information before the brief
- [commitment-tracking.md](./commitment-tracking.md) — resolve At Risk items
- [exec-assistant.md](./exec-assistant.md) — act on Handled / draft follow-ups
