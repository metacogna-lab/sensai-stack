# P0 Report — Rename gstack → sensai

**Phase:** P0 — Rename
**Branch:** `rename/gstack-to-sensai`
**Commit:** `915132a`
**Date:** 2026-07-01
**Status:** COMPLETE ✓

---

## What was done

Executed the mechanical rename from gstack → sensai across the entire codebase per PRD §9.2.

### Inventory (before)

| Variant | Files affected |
|---------|---------------|
| `gstack` (lowercase) | 651 |
| `GStack` (TitleCase) | 81 |
| `GSTACK` (UPPER) | 329 |
| `$B` (CLI symbol) | 77 |

### Passes executed

1. **Pass 1** — `gstack → sensai` in all `.ts`, `.sh`, `.js`, `.json`, `.yaml`, `.yml`, `.tmpl`, `.md`, `.css`, `.html`, `setup` files (excluding CHANGELOG, tasks/, .agents/, dist/, node_modules)
2. **Pass 2** — `GStack → SenSai` in same file set
3. **Pass 3** — `GSTACK → SENSAI` in same file set
4. **Pass 4** — `$B → $S` in `scripts/resolvers/*.ts` and `SKILL.md.tmpl` files **only** (per PRD)
5. **Test files** — separate pass on `*.test.ts` (initially excluded)

### File renames

| Type | Count |
|------|-------|
| `bin/gstack-*` → `bin/sensai-*` | 68 scripts |
| `test/gstack-*.test.ts` → `test/sensai-*.test.ts` | 28 test files |
| `browse/test/gstack-*.test.ts` → `browse/test/sensai-*.test.ts` | 2 test files |
| `gstack-upgrade/` → `sensai-upgrade/` | directory |
| `open-gstack-browser/` → `open-sensai-browser/` | directory |
| `CLAUDE.md` → `SENSAI.md` | schema file |
| `connect-chrome` symlink | updated to `open-sensai-browser` |

### Total commit size

781 files changed, 16,401 insertions, 16,184 deletions.

### Post-rename inventory

| Variant | Source file refs remaining |
|---------|--------------------------|
| `gstack` | 0 (excluding CHANGELOG, tasks/, .agents/) |
| `GStack` | 0 |
| `GSTACK` | 0 |
| `$B` | 0 in resolvers/tmpls |

### Skill docs regenerated

`bun run gen:skill-docs` ran cleanly — 68,065 lines generated across all SKILL.md files, 55 skills, 76 browse commands. Skills now show `(sensai)` branding in Claude Code.

### Tests

- `bun test` (Tier 1 static validation): **PASS** (exit 0)
- Both test runs (pre-commit and post-commit): **PASS**

---

## What must NOT be renamed (preserved)

- Upstream package imports: `bun`, `playwright`, `onnxruntime`
- CHANGELOG history
- `garrytan` GitHub org references
- `gbrain` project name (separate upstream project)

---

## Acceptance criteria

- [x] Zero gstack/GStack/GSTACK refs in source files
- [x] Zero $B refs in resolvers + SKILL.md.tmpl files
- [x] CLAUDE.md renamed to SENSAI.md
- [x] All bin/ scripts renamed sensai-*
- [x] Skill docs regenerated with sensai branding
- [x] bun test passes (Tier 1 static validation)
- [x] Skills show (sensai) branding in Claude Code sidebar
