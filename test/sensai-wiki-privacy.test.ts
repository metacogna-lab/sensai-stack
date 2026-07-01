import { describe, test, expect } from 'bun:test';
import { readFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';

const ROOT = join(import.meta.dir, '..');
const WIKI_DIR = join(ROOT, 'wiki');
const RAW_DIR = join(ROOT, 'raw');

// Minimum verbatim substring length to flag as a potential raw copy
const VERBATIM_THRESHOLD = 120;

function getAllWikiPages(): Array<{ path: string; content: string; frontmatter: string; body: string }> {
  const pages: Array<{ path: string; content: string; frontmatter: string; body: string }> = [];
  if (!existsSync(WIKI_DIR)) return pages;

  function walk(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.name.endsWith('.md')) continue;

      const content = readFileSync(full, 'utf-8');
      const fmMatch = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      pages.push({
        path: full,
        content,
        frontmatter: fmMatch?.[1] ?? '',
        body: fmMatch?.[2] ?? content,
      });
    }
  }
  walk(WIKI_DIR);
  return pages;
}

function getAllRawFiles(): Array<{ path: string; content: string }> {
  const files: Array<{ path: string; content: string }> = [];
  if (!existsSync(RAW_DIR)) return files;

  function walk(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.name.endsWith('.md')) continue;
      files.push({ path: full, content: readFileSync(full, 'utf-8') });
    }
  }
  walk(RAW_DIR);
  return files;
}

// Extract body text from a raw file (below the frontmatter block)
function rawBody(content: string): string {
  const match = content.match(/^---\n[\s\S]*?\n---\n([\s\S]*)$/);
  return match?.[1] ?? content;
}

// Extract lines from raw that look like meaningful prose (>= threshold chars, not headers/blank)
function extractProseSentences(text: string, minLen = VERBATIM_THRESHOLD): string[] {
  return text
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length >= minLen && !l.startsWith('#') && !l.startsWith('---') && !l.startsWith('|'));
}

describe('SenSai wiki privacy boundary', () => {

  // ── Test 1: wiki pages must synthesize, not verbatim-copy raw content ──────
  test('wiki pages do not verbatim-copy long prose sentences from raw sources', () => {
    const wikiPages = getAllWikiPages();
    const rawFiles = getAllRawFiles();

    if (wikiPages.length === 0 || rawFiles.length === 0) return; // nothing to check yet

    const violations: string[] = [];

    for (const raw of rawFiles) {
      const prose = extractProseSentences(rawBody(raw.content));
      for (const sentence of prose) {
        for (const page of wikiPages) {
          if (page.body.includes(sentence)) {
            violations.push(
              `wiki page ${page.path} contains verbatim text from ${raw.path}:\n  "${sentence.slice(0, 80)}..."`
            );
          }
        }
      }
    }

    expect(violations, violations.join('\n')).toHaveLength(0);
  });

  // ── Test 2: redact:true frontmatter field values must not appear in page body ─
  test('fields marked redact:true in frontmatter are absent from page body', () => {
    const wikiPages = getAllWikiPages();
    const violations: string[] = [];

    for (const page of wikiPages) {
      // Find lines like:  fieldname: value  # redact:true  OR  fieldname: value\nredact: true
      const redactMatches = page.frontmatter.matchAll(
        /^(\w[\w_-]*):\s*(.+?)\s*#\s*redact:?\s*true/gm
      );
      for (const match of redactMatches) {
        const value = match[2].trim().replace(/^["']|["']$/g, '');
        if (value && value !== 'true' && value !== 'false' && page.body.includes(value)) {
          violations.push(
            `page ${page.path}: field '${match[1]}' is redact:true but value "${value}" appears in body`
          );
        }
      }
    }

    expect(violations, violations.join('\n')).toHaveLength(0);
  });

  // ── Test 3: wiki page bodies must not contain raw/ file paths inline ────────
  // raw/ paths belong only in sources: frontmatter, never in body prose.
  test('wiki page bodies do not contain raw/ file path references', () => {
    const wikiPages = getAllWikiPages();
    const violations: string[] = [];

    for (const page of wikiPages) {
      // Allow raw/ in code fences (example paths in docs) but not in prose
      const bodyWithoutFences = page.body
        .replace(/```[\s\S]*?```/g, '')  // strip code fences
        .replace(/`[^`]+`/g, '');        // strip inline code

      // Match any raw/ path — bare OR inside [[wikilinks]]; both are violations.
      // raw/ references belong only in sources: frontmatter, never in body prose.
      const rawRefPattern = /\braw\/[a-z]/g;
      const matches = [...bodyWithoutFences.matchAll(rawRefPattern)];
      if (matches.length > 0) {
        violations.push(
          `page ${page.path}: body contains raw/ path reference(s) — ` +
          `use [[wikilinks]] for citations; raw paths belong in sources: frontmatter only`
        );
      }
    }

    expect(violations, violations.join('\n')).toHaveLength(0);
  });

  // ── Structural sanity: wiki/ and raw/ are separate ────────────────────────
  test('wiki/ and raw/ directories are distinct and both present', () => {
    expect(existsSync(WIKI_DIR)).toBe(true);
    // raw/ may not exist yet in brand-new installs — acceptable
    if (existsSync(RAW_DIR)) {
      expect(WIKI_DIR).not.toBe(RAW_DIR);
      expect(WIKI_DIR).not.toContain('raw');
    }
  });

});
