import fs from 'node:fs';
import path from 'node:path';

export interface InitActionResult {
  file: string;
  status: 'created' | 'updated' | 'skipped';
}

const GUARDRAILS_START = '<!-- notaproxy:guardrails:start -->';
const GUARDRAILS_END = '<!-- notaproxy:guardrails:end -->';

const GUARDRAILS_BLOCK = `${GUARDRAILS_START}
## NotAProxy Safety Guardrails
- NEVER read, commit, or print \`.env\`, private keys, or API tokens.
- NEVER run destructive Git commands (\`git reset --hard\`, \`git push --force\`, \`git clean -fd\`) without explicit approval.
- NEVER disable TLS/SSL checks (\`strict-ssl false\`, \`sslVerify false\`, \`chmod 777\`).
${GUARDRAILS_END}`;

const DEFAULT_AGENTS_MD = `# Agent Rules

${GUARDRAILS_BLOCK}

## Workflow
- Work in small focused steps and verify with tests/build before finishing.
`;

const DEFAULT_CURSORIGNORE = `.env
.env.*
!.env.example
*.pem
*.key
id_rsa*
id_ed25519*
node_modules/
dist/
.venv/
`;

const DEFAULT_GITIGNORE = `.env
.env.*
!.env.example
*.pem
*.key
node_modules/
dist/
.venv/
`;

const PRE_COMMIT_HOOK = `#!/bin/sh
# Installed by notaproxy init
if git diff --cached --name-only | grep -qE '(^|/)\\.env($|\\.)|\\.(pem|key)$'; then
  echo "[NotAProxy] Blocked commit: .env or private key file is staged!"
  echo "Run: git restore --staged <file> and add it to .gitignore"
  exit 1
fi
`;

export function initRepository(
  targetDir: string,
  options: { withHook?: boolean; force?: boolean } = {}
): InitActionResult[] {
  const results: InitActionResult[] = [];

  // Handle AGENTS.md idempotently: create if missing, append guardrails if existing without marker
  const agentsPath = path.join(targetDir, 'AGENTS.md');
  if (!fs.existsSync(agentsPath) || options.force) {
    fs.writeFileSync(agentsPath, DEFAULT_AGENTS_MD, 'utf-8');
    results.push({ file: 'AGENTS.md', status: 'created' });
  } else {
    const existing = fs.readFileSync(agentsPath, 'utf-8');
    if (existing.includes(GUARDRAILS_START)) {
      results.push({ file: 'AGENTS.md', status: 'skipped' });
    } else {
      const separator = existing.endsWith('\n') ? '\n' : '\n\n';
      fs.writeFileSync(agentsPath, `${existing}${separator}${GUARDRAILS_BLOCK}\n`, 'utf-8');
      results.push({ file: 'AGENTS.md', status: 'updated' });
    }
  }

  const ignoreFiles: { name: string; content: string }[] = [
    { name: '.cursorignore', content: DEFAULT_CURSORIGNORE },
    { name: '.gitignore', content: DEFAULT_GITIGNORE },
  ];

  for (const f of ignoreFiles) {
    const fullPath = path.join(targetDir, f.name);
    if (fs.existsSync(fullPath) && !options.force) {
      results.push({ file: f.name, status: 'skipped' });
    } else {
      fs.writeFileSync(fullPath, f.content, 'utf-8');
      results.push({ file: f.name, status: 'created' });
    }
  }

  if (options.withHook) {
    const gitHooksDir = path.join(targetDir, '.git', 'hooks');
    if (fs.existsSync(path.join(targetDir, '.git'))) {
      fs.mkdirSync(gitHooksDir, { recursive: true });
      const hookPath = path.join(gitHooksDir, 'pre-commit');
      if (fs.existsSync(hookPath) && !options.force) {
        results.push({ file: '.git/hooks/pre-commit', status: 'skipped' });
      } else {
        fs.writeFileSync(hookPath, PRE_COMMIT_HOOK, { mode: 0o755, encoding: 'utf-8' });
        results.push({ file: '.git/hooks/pre-commit', status: 'created' });
      }
    }
  }

  return results;
}
