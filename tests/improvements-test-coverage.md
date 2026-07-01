# Improvements: Test Coverage

Test coverage analysis for the sensai-specific pipeline layer.
The main test suite (`bun test`) covers the broader gstack infra thoroughly.
These improvements target the sensai wiki/pipeline layer specifically.

---

## Current coverage

| Area | Test file | Coverage |
|------|-----------|---------|
| Wiki privacy boundary | `test/sensai-wiki-privacy.test.ts` | Good (4 tests) |
| Commit gate — unresolved | shell test (manual) | Untested in automation |
| Commit gate — missing frontmatter | shell test (manual) | Untested in automation |
| Wiki lint — broken wikilinks | shell test (manual) | Untested in automation |
| Wiki lint — invalid due date | not tested | Gap |
| Wiki lint — invalid contradiction | not tested | Gap |
| Email import — normal | not tested | Gap |
| Email import — edge cases | not tested | Gap |
| Daily brief — idempotency | not tested | Gap |
| Daily brief — stub correctness | not tested | Gap (F-01 was caught manually) |
| gbrain sync — absent graceful | not tested | Gap |

---

## T-01 — Add wiki gate unit tests
**File to create:** `test/sensai-wiki-gate.test.ts`
**Priority:** HIGH

The gate has no automated test. F-01 category bugs (malformed output) would not
be caught until a human runs `bun test`. A test that spins up a temp wiki and runs
the gate covers the two critical paths:

```typescript
import { describe, test, expect } from 'bun:test';
import { mkdirSync, writeFileSync, rmSync } from 'fs';
import { join } from 'path';
import { spawnSync } from 'child_process';

const GATE = join(import.meta.dir, '../bin/sensai-wiki-gate');

function runGate(dir: string) {
  return spawnSync('bash', [GATE, dir], { encoding: 'utf-8' });
}

describe('sensai-wiki-gate', () => {
  test('exits 0 on clean wiki', () => {
    // write valid client page to temp dir
    // gate should return 0
  });

  test('exits 1 on Status: Unresolved', () => {
    // write page with "Status: Unresolved"
    // gate should return 1
  });

  test('exits 1 on missing required frontmatter', () => {
    // write client page missing sentiment
    // gate should return 1
  });

  test('exits 0 on empty wiki directory', () => {
    // gate should return 0 (skip message)
  });
});
```

---

## T-02 — Add wiki lint unit tests
**File to create:** `test/sensai-wiki-lint.test.ts`
**Priority:** HIGH

```typescript
describe('sensai-wiki-lint', () => {
  test('exits 0 on clean wiki', () => { ... });
  test('exits 1 on broken wikilink', () => { ... });
  test('exits 1 on invalid ISO due date', () => { ... });
  test('exits 1 on invalid contradiction value', () => { ... });
  test('exits 0 when no pages changed (changed scope)', () => { ... });
  test('skips today.md (generated HUD)', () => { ... });
  test('skips index.md, log.md, overview.md', () => { ... });
});
```

The `skips today.md` test is the regression guard for F-02.

---

## T-03 — Add email import unit tests
**File to create:** `test/sensai-email-import.test.ts`
**Priority:** MEDIUM

```typescript
describe('sensai-email-import', () => {
  test('writes file with correct frontmatter from valid email', () => {
    // pipe well-formed email, check output frontmatter fields
  });

  test('uses today\'s date when Date header is missing', () => { ... });

  test('falls back to no-subject slug when Subject is missing', () => { ... });

  test('exits 1 on empty stdin', () => { ... });

  test('strips HTML tags from body', () => { ... });

  test('routes to custom --out directory', () => { ... });

  test('slugifies subject correctly (lowercase, hyphens, 60-char cap)', () => { ... });
});
```

---

## T-04 — Add daily brief unit tests
**File to create:** `test/sensai-daily-brief.test.ts`
**Priority:** MEDIUM

Key scenarios to test:

```typescript
describe('sensai-daily-brief', () => {
  test('exits 0 on dry-run', () => { ... });

  test('skips if brief already logged for today', () => {
    // write a matching log.md entry, verify script exits without writing today.md
  });

  test('--force regenerates even if brief exists', () => { ... });

  test('stub wikilinks use [[index]], not [[clients/]]', () => {
    // run stub brief, grep today.md for '[[clients/' — should be absent
    // This is the regression test for F-01
  });

  test('exits 0 when wiki is missing', () => { ... });
});
```

The `stub wikilinks use [[index]]` test is the regression guard for F-01.

---

## T-05 — Privacy test: add redact:true inline frontmatter format
**File:** `test/sensai-wiki-privacy.test.ts`
**Priority:** LOW

The current redact test only handles the inline comment pattern:
```yaml
budget: $2M  # redact:true
```

The SENSAI.md spec also mentions `redact: true` as a standalone field:
```yaml
redact: true
budget_internal: $1.8M
```

These two patterns behave differently and should both be tested.

---

## T-06 — Integration test: full ingest → lint → gate pipeline
**Priority:** LOW (requires LLM, so eval-tier only)

A full integration test that:
1. Places a fixture file in `raw/`
2. Runs `/sensai-ingest` (LLM call)
3. Verifies `wiki/` pages were created with correct frontmatter
4. Runs the gate and lint
5. Checks the log.md entry

This belongs in `test/skill-e2e-sensai-pipeline.test.ts` using the existing
E2E harness. Skip in free tier (requires `EVALS=1`).
