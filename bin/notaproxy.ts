#!/usr/bin/env node
import path from 'node:path';
import { analyzeCommand } from '../src/utils/commandAnalyzer';
import { auditRepository } from './repoAuditor';
import { initRepository } from './repoInit';

const [, , subcommand, ...args] = process.argv;

function printHelp(): void {
  console.log(`
NotAProxy CLI — Stop being a meat proxy.

Usage:
  notaproxy init [--hook] [--force]   Create AGENTS.md, .cursorignore, .gitignore (and optional pre-commit hook)
  notaproxy audit [path]              Audit repository for vibe-coding safety
  notaproxy check "<command>"         Analyze a terminal command for dangerous flags before running it
`);
}

if (!subcommand || subcommand === 'help' || subcommand === '--help' || subcommand === '-h') {
  printHelp();
  process.exit(0);
}

if (subcommand === 'init') {
  const withHook = args.includes('--hook');
  const force = args.includes('--force');
  const targetDir = process.cwd();
  console.log(`\nNotAProxy Init: ${targetDir}\n`);
  const results = initRepository(targetDir, { withHook, force });
  for (const item of results) {
    console.log(`[${item.status.toUpperCase()}] ${item.file}`);
  }
  console.log('');
  process.exit(0);
}

if (subcommand === 'audit') {
  const targetDir = path.resolve(process.cwd(), args[0] ?? '.');
  console.log(`\nNotAProxy Repo Audit: ${targetDir}\n`);
  const results = auditRepository(targetDir);

  let hasFail = false;
  for (const item of results) {
    const tag =
      item.status === 'pass' ? '[PASS]' : item.status === 'warn' ? '[WARN]' : '[FAIL]';
    console.log(`${tag} ${item.title}: ${item.details}`);
    if (item.status === 'fail') hasFail = true;
  }

  console.log('');
  process.exit(hasFail ? 1 : 0);
}

if (subcommand === 'check') {
  const cmd = args.join(' ').trim();
  if (!cmd) {
    console.error('Please provide a command to check. Example: notaproxy check "git reset --hard"');
    process.exit(1);
  }

  const analysis = analyzeCommand(cmd);
  console.log(`\nCommand: $ ${analysis.command}`);
  console.log(`Risk:    ${analysis.overallRisk.toUpperCase()}\n`);

  if (analysis.findings.length === 0) {
    console.log('No specific risk pattern matched. Verify flags before executing.\n');
    process.exit(0);
  }

  for (const f of analysis.findings) {
    console.log(`- [${f.risk.toUpperCase()}] ${f.title.en}`);
    console.log(`  ${f.explanation.en}`);
    if (f.saferAlternative) {
      console.log(`  Safer: ${f.saferAlternative}`);
    }
  }
  console.log('');
  process.exit(analysis.overallRisk === 'danger' ? 2 : 0);
}

console.error(`Unknown command: ${subcommand}`);
printHelp();
process.exit(1);
