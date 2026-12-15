import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { initRepository } from './repoInit';

describe('initRepository', () => {
  it('creates AGENTS.md, .cursorignore, .gitignore and optional pre-commit hook without overwriting existing files', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'notaproxy-init-'));
    fs.mkdirSync(path.join(tmp, '.git'));
    fs.writeFileSync(path.join(tmp, '.gitignore'), 'custom\n');

    const res = initRepository(tmp, { withHook: true });
    expect(res.find((r) => r.file === 'AGENTS.md')?.status).toBe('created');
    expect(res.find((r) => r.file === '.cursorignore')?.status).toBe('created');
    expect(res.find((r) => r.file === '.gitignore')?.status).toBe('skipped');
    expect(res.find((r) => r.file === '.git/hooks/pre-commit')?.status).toBe('created');
    expect(fs.readFileSync(path.join(tmp, '.gitignore'), 'utf-8')).toBe('custom\n');

    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('appends guardrails idempotently to an existing AGENTS.md without overwriting user rules', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'notaproxy-init-merge-'));
    fs.writeFileSync(path.join(tmp, 'AGENTS.md'), '# My Custom Rules\n- Use pnpm\n');

    const first = initRepository(tmp);
    expect(first.find((r) => r.file === 'AGENTS.md')?.status).toBe('updated');
    const merged = fs.readFileSync(path.join(tmp, 'AGENTS.md'), 'utf-8');
    expect(merged).toContain('# My Custom Rules');
    expect(merged).toContain('<!-- notaproxy:guardrails:start -->');

    // Second run must skip cleanly without duplicating
    const second = initRepository(tmp);
    expect(second.find((r) => r.file === 'AGENTS.md')?.status).toBe('skipped');

    fs.rmSync(tmp, { recursive: true, force: true });
  });
});
