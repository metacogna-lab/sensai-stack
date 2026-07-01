# Improvements: Shell Scripts

Findings from the 2026-07-02 end-to-end pipeline test.
Status: **Fixed** = applied in this session. **Recommended** = not yet applied.

---

## Applied fixes

### S-01 — Stub brief broken wikilinks (FIXED)
**File:** `bin/sensai-daily-brief`

Stub wikilinks `[[decisions/]]`, `[[clients/]]`, `[[commitments/]]` were directory
paths, not valid page slugs. Changed all three to `[[index]]`.

**Before:**
```bash
echo "- $OPEN_DECISIONS open decision(s) — see [[decisions/]]"
echo "- $OVERDUE_COUNT overdue commitment(s) — see [[commitments/]]"
echo "- $ACTIVE_CLIENTS active client(s) tracked — see [[clients/]]"
```

**After:**
```bash
echo "- $OPEN_DECISIONS open decision(s) — see [[index]]"
echo "- $OVERDUE_COUNT overdue commitment(s) — see [[index]]"
echo "- $ACTIVE_CLIENTS active client(s) tracked — see [[index]]"
```

---

### S-02 — wiki-lint skip list missing today.md (FIXED)
**File:** `bin/sensai-wiki-lint`

`wiki/hud/today.md` is a generated artifact (like `log.md`). Added it to the
skip list so lint doesn't flag valid stub patterns as errors.

**Before:**
```bash
case "$basename" in index.md|log.md|overview.md) continue ;; esac
```

**After:**
```bash
case "$basename" in index.md|log.md|overview.md|today.md) continue ;; esac
```

---

## Recommended improvements

### S-03 — Stub brief should enumerate specific pages, not just counts
**File:** `bin/sensai-daily-brief`
**Priority:** MEDIUM

The stub brief shows `3 open decisions — see [[index]]`. A better stub would list
the actual page slugs so the brief is useful without running the full LLM:

```bash
# Instead of counts, list decision titles
while IFS= read -r f; do
  title=$(grep "^title:" "$f" | sed 's/title:[[:space:]]*//')
  due=$(grep "^due:" "$f" | sed 's/due:[[:space:]]*//')
  slug=$(basename "$f" .md)
  echo "- [[decisions/${slug}]] — ${title}${due:+ (due $due)}"
done < <(grep -rl "^status: open" "$WIKI_DIR/decisions/" 2>/dev/null)
```

This makes the stub brief actionable. The full `/sensai-brief` would still add
sentiment analysis and suggested actions.

---

### S-04 — email import should exit 1 on empty body (option)
**File:** `bin/sensai-email-import`
**Priority:** LOW

Currently exits 0 with a warning when the body is empty. This means a bounce
message or auto-reply could create a raw file with no useful content, which would
silently produce an empty wiki page on ingest.

Options:
- Keep exit 0 (current) — allows empty-body files to be ingested; agent handles gracefully
- Change to exit 1 — caller must decide to continue; prevents junk raw files

If keeping exit 0, add a `content_warning: empty_body` field to the frontmatter
so the ingest pipeline can skip or flag it.

---

### S-05 — gbrain-people-sync dry-run should work without gbrain installed
**File:** `bin/sensai-gbrain-people-sync`
**Priority:** LOW

`--dry-run` currently exits early when gbrain is not found:

```bash
if ! command -v gbrain &>/dev/null; then
  echo "sensai-gbrain-people-sync: gbrain not found — skipping"
  exit 0
fi
```

The dry-run should still list people pages even when gbrain is absent, since it's
useful to preview what would be synced:

```bash
if ! command -v gbrain &>/dev/null; then
  if [ "$DRY_RUN" -eq 1 ]; then
    echo "sensai-gbrain-people-sync: [dry-run] gbrain not installed — would sync:"
    find "$PEOPLE_DIR" -name "*.md" | while IFS= read -r f; do
      echo "  - $(basename "$f" .md)"
    done
    exit 0
  fi
  echo "sensai-gbrain-people-sync: gbrain not found — skipping"
  exit 0
fi
```

---

### S-06 — wiki-lint duplicate broken-link counting
**File:** `bin/sensai-wiki-lint`
**Priority:** LOW

The lint counts broken wikilinks twice — once for display (inner `while` loop) and
once for the exit code (second `grep + wc` pass). This is two passes over the same
data and slightly redundant.

A cleaner approach is to write the count to a temp variable from the display pass:

```bash
# Single pass: display and count simultaneously
BROKEN_COUNT=0
while IFS= read -r link; do
  target="${WIKI_DIR}/${link}.md"
  if [ ! -f "$target" ]; then
    echo "BROKEN wikilink [[${link}]] in ${file} → ${target} not found" >&2
    BROKEN_COUNT=$((BROKEN_COUNT + 1))
  fi
done < <(grep -oE '\[\[[^]]+\]\]' "$file" 2>/dev/null | sed 's/\[\[//;s/\]\]//;s/#.*//' | sort -u)
ERRORS=$((ERRORS + BROKEN_COUNT))
```

This avoids spawning a second subshell and makes the logic easier to follow.

---

### S-07 — wiki-gate should also skip hud/ directory
**File:** `bin/sensai-wiki-gate`
**Priority:** LOW

The gate's Pass 2 frontmatter check requires `type`, `title`, `updated` on all pages.
HUD pages have these fields, so the gate passes — but the gate's skip list only covers
`index.md|log.md|overview.md`. If the stub brief ever writes a page missing one of
those fields (e.g., during a partial write), the gate would fire on a generated file.

Adding `today.md` to the gate skip list makes the defensive perimeter consistent:

```bash
case "$basename" in
  index.md|log.md|overview.md|today.md) continue ;;
esac
```

---

### S-08 — Date comparison in daily brief uses [[ not [ 
**File:** `bin/sensai-daily-brief`
**Priority:** INFO

`[[ "$due" < "$TODAY" ]]` uses bash conditional syntax. The shebang is `#!/bin/bash`
and ISO date lexicographic ordering is correct — this is not a bug. Noting here for
awareness: if the shebang ever changes to `#!/bin/sh`, this line will fail.

No action required while the script targets bash explicitly.
