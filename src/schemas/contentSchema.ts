import { z } from 'zod';

export const LocalizedTextSchema = z.object({
  ru: z.string().min(1),
  en: z.string().min(1),
});

export const LocalizedListSchema = z.object({
  ru: z.array(z.string().min(1)).min(1),
  en: z.array(z.string().min(1)).min(1),
});

export const GitSimStateSchema = z.object({
  kind: z.literal('git'),
  branch: z.string().min(1),
  branches: z.array(z.string().min(1)).optional(),
  commits: z.array(
    z.object({
      id: z.string().min(1),
      message: z.string().min(1),
    })
  ),
  workingTree: z.array(
    z.object({
      name: z.string().min(1),
      status: z.enum(['untracked', 'modified', 'staged', 'clean']),
    })
  ),
  stashed: z.number().int().nonnegative().optional(),
});

export const DockerSimStateSchema = z.object({
  kind: z.literal('docker'),
  images: z.array(
    z.object({
      name: z.string().min(1),
      tag: z.string().min(1),
      size: z.string().min(1),
    })
  ),
  containers: z.array(
    z.object({
      name: z.string().min(1),
      image: z.string().min(1),
      status: z.enum(['running', 'stopped']),
      ports: z.string().optional(),
    })
  ),
  volumes: z.array(z.string().min(1)).optional(),
});

export const SimulatorStateSchema = z.discriminatedUnion('kind', [
  GitSimStateSchema,
  DockerSimStateSchema,
]);

export const ConsequenceStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('consequence'),
  prompt: LocalizedTextSchema,
  command: z.string().optional(),
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        label: LocalizedTextSchema,
        isCorrect: z.boolean(),
        explanation: LocalizedTextSchema,
      })
    )
    .min(2)
    .refine((opts) => opts.some((o) => o.isCorrect), {
      message: 'At least one consequence option must be marked isCorrect: true',
    }),
});

export const BuilderStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('builder'),
  prompt: LocalizedTextSchema,
  hint: LocalizedTextSchema,
  tokens: z.array(z.string().min(1)).min(2),
  expectedCommand: z.string().min(1),
  explanation: LocalizedTextSchema,
});

export const TerminalStepSchema = z.object({
  id: z.string().min(1),
  type: z.literal('terminal'),
  simulator: z.enum(['git', 'docker']),
  prompt: LocalizedTextSchema,
  hint: LocalizedTextSchema,
  initialState: SimulatorStateSchema,
  acceptedCommands: z.array(z.string().min(1)).min(1),
  terminalOutput: z.string(),
  resultingState: SimulatorStateSchema,
  explanation: LocalizedTextSchema,
});

export const ExerciseStepSchema = z.discriminatedUnion('type', [
  ConsequenceStepSchema,
  BuilderStepSchema,
  TerminalStepSchema,
]);

export const ModuleContentSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  title: LocalizedTextSchema,
  summary: LocalizedTextSchema,
  commandsCovered: z.array(z.string().min(1)),
  theory: LocalizedListSchema,
  aiTrap: z.object({
    title: LocalizedTextSchema,
    badCommand: z.string().min(1),
    explanation: LocalizedTextSchema,
  }),
  steps: z.array(ExerciseStepSchema).min(1),
});

export const TrackMetaSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  status: z.enum(['active', 'coming_soon']),
  title: LocalizedTextSchema,
  subtitle: LocalizedTextSchema,
  description: LocalizedTextSchema,
  icon: z.enum(['git', 'docker', 'github', 'linux', 'network', 'terminal', 'shield']),
  accentColor: z.string().min(1),
  moduleFiles: z.array(z.string().min(1)),
});

export const RadarCommandEntrySchema = z.object({
  id: z.string().min(1),
  command: z.string().min(1),
  aliases: z.array(z.string().min(1)).optional(),
  category: z.enum(['git', 'docker', 'linux', 'network', 'packages']),
  risk: z.enum(['safe', 'caution', 'danger']),
  summary: LocalizedTextSchema,
  why: LocalizedTextSchema,
  saferAlternative: z.string().min(1).optional(),
});

export const DiagnosticQuestionSchema = z.object({
  id: z.string().min(1),
  moduleId: z.string().min(1),
  question: LocalizedTextSchema,
  code: z.string().optional(),
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        label: LocalizedTextSchema,
        isCorrect: z.boolean(),
      })
    )
    .min(2)
    .refine((opts) => opts.filter((o) => o.isCorrect).length === 1, {
      message: 'Diagnostic question must have exactly one isCorrect: true option',
    }),
  explanation: LocalizedTextSchema,
});
