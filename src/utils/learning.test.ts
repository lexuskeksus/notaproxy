import { it, expect } from 'vitest';
import { readCheckpoint, recordStep, shuffled } from './learning';
import { createInitialProgress, mergeProgress, saveProgress, updateModuleStatus } from './storage';
import { analyzeCommand } from './commandAnalyzer';
import type { BuilderStep } from '../types/content';

const title = { en: 'Example', ru: 'Пример' };
const step: BuilderStep = {
  id: 'step-2', type: 'builder', expectedCommand: 'git init',
  tokens: ['git', 'init'], prompt: title, hint: title, explanation: title,
};
const point = {
  stepId: step.id, selected: null, tokens: ['git'], hint: true,
  passed: false, updatedAt: '2025-01-01T00:00:00.000Z',
};
const local = recordStep(createInitialProgress(), 'git', 'intro', point);

it('shuffles a copy without separating answers from their IDs', () => {
  const options = [{ id: 'a', correct: true }, { id: 'b', correct: false }];
  const mixed = shuffled(options, () => 0);
  expect(mixed[1]).toBe(options[0]);
  expect(options[0].correct).toBe(true);
});

it('restores a partially assembled command by stable step ID after reload', () => {
  const saved = JSON.parse(JSON.stringify(local)).checkpoints['git:intro'];
  expect(readCheckpoint([{ ...step, id: 'earlier' }, step], saved))
    .toMatchObject({ index: 1, tokens: ['git'], hint: true, passed: false });
  expect(readCheckpoint([], saved)).toBeUndefined();
  expect(readCheckpoint([step], { ...saved, passed: true, tokens: ['x'] }))
    .toMatchObject({ tokens: [], passed: false });
});

it('merges newer checkpoints and keeps other tracks', () => {
  const cloud = recordStep(recordStep(createInitialProgress(), 'linux', 'intro', point),
    'git', 'intro', { ...point, tokens: ['git', 'init'], updatedAt: '2025-02-01T00:00:00.000Z' });
  for (const result of [mergeProgress(local, cloud), mergeProgress(cloud, local)]) {
    expect(result.lastActive).toEqual(cloud.lastActive);
    expect(result.checkpoints).toEqual(cloud.checkpoints);
  }
});

it('does not restore old drafts after completion', () => {
  const completed = updateModuleStatus(local, 'git', 'intro', 'completed', title, title);
  expect(mergeProgress(local, completed).checkpoints?.['git:intro']).toBeUndefined();
});

it('reports inaccessible browser storage', () => {
  expect(saveProgress(local)).toBe(false);
});

it.each([
  ['git branch demo', 'caution'], ['git branch', 'safe'],
  ['git status && git switch demo', 'unknown'], ['git status > result.txt', 'unknown'],
  ['git diff --staged', 'safe'], ['git diff --output=file', 'unknown'],
  ['unrecognized', 'unknown'], ['git status && git reset --hard', 'danger'],
])('classifies %s conservatively', (input, risk) => {
  expect(analyzeCommand(input).overallRisk).toBe(risk);
});
