import type { ExerciseStep, ModuleContent, UserProgress } from '../types/content';

export function shuffled<T>(items: readonly T[], random = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface Checkpoint {
  stepId: string;
  selected: string | null;
  tokens: string[];
  hint: boolean;
  passed: boolean;
  updatedAt: string;
}

export function readCheckpoint(steps: ExerciseStep[], saved?: Checkpoint) {
  const index = steps.findIndex(s => s.id === saved?.stepId);
  const step = steps[index];
  if (!step || !saved || !Array.isArray(saved.tokens)) return;
  const option = step.type === 'consequence'
    ? step.options.find(o => o.id === saved.selected) : undefined;
  const tokens = step.type === 'builder'
    ? saved.tokens.filter(t => step.tokens.includes(t)) : [];
  const passed = step.type === 'consequence' ? option?.isCorrect === true :
    step.type === 'builder' ? saved.passed === true && tokens.join(' ') === step.expectedCommand :
    saved.passed === true;
  return { index, selected: option?.id ?? null, tokens, hint: saved.hint === true, passed };
}

export function recordStep(prev: UserProgress, trackId: string, moduleId: ModuleContent['id'], point: Checkpoint) {
  const key = trackId + ':' + moduleId;
  return {
    ...prev,
    checkpoints: { ...prev.checkpoints, [key]: point },
    lastActive: { trackId, moduleId, updatedAt: point.updatedAt },
  };
}
