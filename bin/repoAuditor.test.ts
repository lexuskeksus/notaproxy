import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { auditRepository } from './repoAuditor';

describe('auditRepository', () => {
  it('flags missing .gitignore and .dockerignore when Dockerfile exists', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'notaproxy-audit-'));
    fs.writeFileSync(path.join(tmp, 'Dockerfile'), 'FROM node:22-alpine\n');

    const results = auditRepository(tmp);
    expect(results.find((r) => r.id === 'gitignore')?.status).toBe('fail');
    expect(results.find((r) => r.id === 'dockerignore')?.status).toBe('fail');
    expect(results.find((r) => r.id === 'cursorignore')?.status).toBe('warn');

    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('passes when .gitignore ignores .env, .cursorignore and AGENTS.md exist', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'notaproxy-audit-ok-'));
    fs.writeFileSync(path.join(tmp, '.gitignore'), '.env\nnode_modules/\n');
    fs.writeFileSync(path.join(tmp, '.cursorignore'), '.env\n');
    fs.writeFileSync(path.join(tmp, 'AGENTS.md'), '# Rules\n');

    const results = auditRepository(tmp);
    expect(results.every((r) => r.status === 'pass')).toBe(true);

    fs.rmSync(tmp, { recursive: true, force: true });
  });
});
