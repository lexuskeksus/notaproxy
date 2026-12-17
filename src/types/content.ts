export type Language = 'ru' | 'en';

export interface LocalizedText {
  ru: string;
  en: string;
}

export interface LocalizedList {
  ru: string[];
  en: string[];
}

export type TrackStatus = 'active' | 'coming_soon';
export type TrackIconName = 'git' | 'docker' | 'github' | 'linux' | 'network' | 'terminal' | 'shield';

export type RadarRiskLevel = 'safe' | 'caution' | 'danger';

export interface RadarCommandEntry {
  id: string;
  command: string;
  aliases?: string[];
  category: 'git' | 'docker' | 'linux' | 'network' | 'packages';
  risk: RadarRiskLevel;
  summary: LocalizedText;
  why: LocalizedText;
  saferAlternative?: string;
}

export interface TrackMeta {
  id: string;
  order: number;
  status: TrackStatus;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  icon: TrackIconName;
  accentColor: string;
  moduleFiles: string[];
}

export interface GitFileState {
  name: string;
  status: 'untracked' | 'modified' | 'staged' | 'clean';
}

export interface GitCommitNode {
  id: string;
  message: string;
}

export interface GitSimState {
  kind: 'git';
  branch: string;
  branches?: string[];
  commits: GitCommitNode[];
  workingTree: GitFileState[];
  stashed?: number;
}

export interface DockerImageState {
  name: string;
  tag: string;
  size: string;
}

export interface DockerContainerState {
  name: string;
  image: string;
  status: 'running' | 'stopped';
  ports?: string;
}

export interface DockerSimState {
  kind: 'docker';
  images: DockerImageState[];
  containers: DockerContainerState[];
  volumes?: string[];
}

export interface LinuxSimState {
  kind: 'linux';
  cwd: string;
  files: { name: string; perms: string; size: string }[];
  services?: { name: string; status: 'active' | 'failed' | 'stopped' }[];
}

export interface NetworkSimState {
  kind: 'network';
  host: string;
  ports: { port: number; service: string; state: 'open' | 'closed' | 'filtered' }[];
  dnsRecord?: string;
}

export type SimulatorState = GitSimState | DockerSimState | LinuxSimState | NetworkSimState;

export interface RadarErrorEntry {
  id: string;
  errorText: string;
  category: 'git' | 'docker' | 'linux' | 'network' | 'packages';
  meaning: LocalizedText;
  checklist: LocalizedList;
  avoidCommand?: string;
}

export interface ConfigTemplateEntry {
  id: string;
  filename: string;
  title: LocalizedText;
  description: LocalizedText;
  content: string;
}

export interface ConsequenceOption {
  id: string;
  label: LocalizedText;
  isCorrect: boolean;
  explanation: LocalizedText;
}

export interface ConsequenceStep {
  id: string;
  type: 'consequence';
  prompt: LocalizedText;
  command?: string;
  options: ConsequenceOption[];
}

export interface BuilderStep {
  id: string;
  type: 'builder';
  prompt: LocalizedText;
  hint: LocalizedText;
  tokens: string[];
  expectedCommand: string;
  explanation: LocalizedText;
}

export interface TerminalStep {
  id: string;
  type: 'terminal';
  simulator: 'git' | 'docker' | 'linux' | 'network';
  prompt: LocalizedText;
  hint: LocalizedText;
  initialState: SimulatorState;
  acceptedCommands: string[];
  terminalOutput: string;
  resultingState: SimulatorState;
  explanation: LocalizedText;
}

export type ExerciseStep = ConsequenceStep | BuilderStep | TerminalStep;

export interface AiTrapBlock {
  title: LocalizedText;
  badCommand: string;
  explanation: LocalizedText;
}

export interface ModuleContent {
  id: string;
  order: number;
  title: LocalizedText;
  summary: LocalizedText;
  commandsCovered: string[];
  theory: LocalizedList;
  aiTrap: AiTrapBlock;
  steps: ExerciseStep[];
}

export interface DiagnosticOption {
  id: string;
  label: LocalizedText;
  isCorrect: boolean;
}

export interface DiagnosticQuestion {
  id: string;
  moduleId: string;
  question: LocalizedText;
  code?: string;
  options: DiagnosticOption[];
  explanation: LocalizedText;
}

export interface LoadedTrack {
  meta: TrackMeta;
  modules: ModuleContent[];
  diagnostics: DiagnosticQuestion[];
}

export type ModuleProgressStatus = 'not_started' | 'familiar' | 'completed';

export interface RecentActivityItem {
  trackId: string;
  moduleId: string;
  moduleTitle: LocalizedText;
  trackTitle: LocalizedText;
  status: ModuleProgressStatus;
  updatedAt: string;
}

export interface UserProgress {
  version: 1;
  language: Language;
  theme?: 'light' | 'dark';
  modules: Record<string, Record<string, ModuleProgressStatus>>;
  recentActivity: RecentActivityItem[];
  checkpoints?: Record<string, import('../utils/learning').Checkpoint>;
  lastActive?: {
    updatedAt?: string;
    trackId: string;
    moduleId: string;
  };
}
