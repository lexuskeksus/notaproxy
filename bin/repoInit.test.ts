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
});
