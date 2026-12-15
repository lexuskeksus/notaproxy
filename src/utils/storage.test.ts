import { describe, expect, it } from 'vitest';
import { createInitialProgress, getModuleStatus, updateModuleStatus } from './storage';

describe('storage progress helpers', () => {
  it('marks module as familiar and then upgrades to completed without downgrading', () => {
    let progress = createInitialProgress('ru');

    progress = updateModuleStatus(
      progress,
      'git',
      'repo-status',
      'familiar',
      { ru: 'Репозиторий', en: 'Repository' },
      { ru: 'Git', en: 'Git' }
    );
    expect(getModuleStatus(progress, 'git', 'repo-status')).toBe('familiar');

    progress = updateModuleStatus(
      progress,
      'git',
      'repo-status',
      'completed',
      { ru: 'Репозиторий', en: 'Repository' },
      { ru: 'Git', en: 'Git' }
    );
    expect(getModuleStatus(progress, 'git', 'repo-status')).toBe('completed');

    // Should not downgrade completed -> familiar
    progress = updateModuleStatus(
      progress,
      'git',
      'repo-status',
      'familiar',
      { ru: 'Репозиторий', en: 'Repository' },
      { ru: 'Git', en: 'Git' }
    );
    expect(getModuleStatus(progress, 'git', 'repo-status')).toBe('completed');
  });
});
