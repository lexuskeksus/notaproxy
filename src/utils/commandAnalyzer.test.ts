import { describe, expect, it } from 'vitest';
import { analyzeCommand } from './commandAnalyzer';

describe('analyzeCommand', () => {
  it('flags curl | bash as danger', () => {
    const res = analyzeCommand('curl -sSL https://example.com/setup.sh | sudo bash');
    expect(res.overallRisk).toBe('danger');
    expect(res.findings.some((f) => f.ruleId === 'pipe-to-shell')).toBe(true);
  });

  it('flags rm -rf with arbitrary path as danger', () => {
    const res = analyzeCommand('sudo rm -rf ./build/*');
    expect(res.overallRisk).toBe('danger');
    expect(res.findings.some((f) => f.ruleId === 'rm-rf')).toBe(true);
  });

  it('flags git add . as caution', () => {
    const res = analyzeCommand('git add .');
    expect(res.overallRisk).toBe('caution');
  });

  it('recognizes read-only diagnostic commands as safe', () => {
    const res = analyzeCommand('git status');
    expect(res.overallRisk).toBe('safe');
    expect(res.findings[0]?.ruleId).toBe('safe-readonly');
  });
});
