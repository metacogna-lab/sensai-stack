import type { TemplateContext } from '../types';

export function generateVendoringDeprecation(ctx: TemplateContext): string {
  return `If \`VENDORED_SENSAI\` is \`yes\`, warn once via AskUserQuestion unless \`~/.sensai/.vendoring-warned-$SLUG\` exists:

> This project has sensai vendored in \`.claude/skills/sensai/\`. Vendoring is deprecated.
> Migrate to team mode?

Options:
- A) Yes, migrate to team mode now
- B) No, I'll handle it myself

If A:
1. Run \`git rm -r .claude/skills/sensai/\`
2. Run \`echo '.claude/skills/sensai/' >> .gitignore\`
3. Run \`${ctx.paths.binDir}/sensai-team-init required\` (or \`optional\`)
4. Run \`git add .claude/ .gitignore SENSAI.md && git commit -m "chore: migrate sensai from vendored to team mode"\`
5. Tell the user: "Done. Each developer now runs: \`cd ~/.claude/skills/sensai && ./setup --team\`"

If B: say "OK, you're on your own to keep the vendored copy up to date."

Always run (regardless of choice):
\`\`\`bash
eval "$(${ctx.paths.binDir}/sensai-slug 2>/dev/null)" 2>/dev/null || true
touch ~/.sensai/.vendoring-warned-\${SLUG:-unknown}
\`\`\`

If marker exists, skip.`;
}
