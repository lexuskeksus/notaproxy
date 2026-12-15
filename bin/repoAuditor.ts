import fs from 'node:fs';
import path from 'node:path';

export type AuditStatus = 'pass' | 'warn' | 'fail';

export interface AuditCheckResult {
  id: string;
  status: AuditStatus;
  title: string;
  details: string;
}

export function auditRepository(targetDir: string): AuditCheckResult[] {
  const results: AuditCheckResult[] = [];

  const gitignorePath = path.join(targetDir, '.gitignore');
  if (!fs.existsSync(gitignorePath)) {
    results.push({
      id: 'gitignore',
      status: 'fail',
      title: '.gitignore',
      details: 'Missing .gitignore — secrets (.env) and node_modules may be committed.',
    });
  } else {
    const content = fs.readFileSync(gitignorePath, 'utf-8');
    const ignoresEnv = /^\s*\.env\b/m.test(content);
    results.push(
      ignoresEnv
        ? {
            id: 'gitignore',
            status: 'pass',
            title: '.gitignore',
            details: '.gitignore exists and ignores .env.',
          }
        : {
            id: 'gitignore',
            status: 'fail',
            title: '.gitignore',
            details: '.gitignore exists, but does not ignore .env!',
          }
    );
  }

  const hasCursorIgnore = fs.existsSync(path.join(targetDir, '.cursorignore'));
  results.push(
    hasCursorIgnore
      ? {
          id: 'cursorignore',
          status: 'pass',
          title: '.cursorignore',
          details: '.cursorignore protects secrets from AI IDE indexing.',
        }
      : {
          id: 'cursorignore',
          status: 'warn',
          title: '.cursorignore',
          details: 'Missing .cursorignore — AI IDEs may read .env or private keys.',
        }
  );

  const hasAgentRules = ['AGENTS.md', 'CLAUDE.md', '.cursorrules'].some((f) =>
    fs.existsSync(path.join(targetDir, f))
  );
  results.push(
    hasAgentRules
      ? {
          id: 'agent-rules',
          status: 'pass',
          title: 'Agent Rules',
          details: 'Found agent guardrail file (AGENTS.md / CLAUDE.md / .cursorrules).',
        }
      : {
          id: 'agent-rules',
          status: 'warn',
          title: 'Agent Rules',
          details: 'No AGENTS.md / .cursorrules found to set guardrails for AI agents.',
        }
  );

  const hasDockerfile = fs.existsSync(path.join(targetDir, 'Dockerfile'));
  if (hasDockerfile) {
    const hasDockerignore = fs.existsSync(path.join(targetDir, '.dockerignore'));
    results.push(
      hasDockerignore
        ? {
            id: 'dockerignore',
            status: 'pass',
            title: '.dockerignore',
            details: '.dockerignore is present alongside Dockerfile.',
          }
        : {
            id: 'dockerignore',
            status: 'fail',
            title: '.dockerignore',
            details: 'Dockerfile found without .dockerignore — .git and .env may leak into image!',
          }
    );
  }

  return results;
}
