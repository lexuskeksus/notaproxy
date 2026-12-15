import fs from 'node:fs';
import path from 'node:path';

export interface InitActionResult {
  file: string;
  status: 'created' | 'skipped';
}

const DEFAULT_AGENTS_MD = `# Agent Rules

## Safety Boundaries
- NEVER read, commit, or print \`.env\`, private keys, or API tokens.
- NEVER run destructive Git commands (\`git reset --hard\`, \`git push --force\`, \`git clean -fd\`) without explicit approval.
- NEVER disable TLS/SSL checks (\`strict-ssl false\`, \`sslVerify false\`, \`chmod 777\`).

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
  const files: { name: string; content: string }[] = [
    { name: 'AGENTS.md', content: DEFAULT_AGENTS_MD },
    { name: '.cursorignore', content: DEFAULT_CURSORIGNORE },
    { name: '.gitignore', content: DEFAULT_GITIGNORE },
  ];

  for (const f of files) {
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
