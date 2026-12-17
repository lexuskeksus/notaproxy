import { shuffled, readCheckpoint, type Checkpoint } from '../utils/learning';
import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import type {
  ExerciseStep,
  Language,
  LoadedTrack,
  ModuleContent,
} from '@/types/content';
import { getT } from '@/i18n/translations';
import { SimulatorVisualizer } from './SimulatorVisualizer';

interface ModuleTrainerProps {
  track: LoadedTrack;
  module: ModuleContent;
  lang: Language;
  onBackToTrack: () => void;
  checkpoint?: Checkpoint;
  onSave: (point: Checkpoint) => void;
  onCompleteModule: () => void;
  nextModule?: ModuleContent;
  onOpenNextModule?: (moduleId: string) => void;
}

function normalizeCmd(cmd: string): string {
  return cmd.trim().replace(/\s+/g, ' ');
}

export const ModuleTrainer: React.FC<ModuleTrainerProps> = ({
  track,
  module,
  lang,
  onBackToTrack,
  onCompleteModule,
  checkpoint,
  onSave,
  nextModule,
  onOpenNextModule,
}) => {
  const t = getT(lang);
  const [resume] = useState(() => readCheckpoint(module.steps, checkpoint));
  const [steps] = useState(() => module.steps.map(step =>
    step.type === 'consequence' ? { ...step, options: shuffled(step.options) } : step
  ));
  const [stepIdx, setStepIdx] = useState(resume?.index ?? 0);
  const [finished, setFinished] = useState(false);

  // Per-step interactive state
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(resume?.selected ?? null);
  const [builderTokens, setBuilderTokens] = useState<string[]>(resume?.tokens ?? []);
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalHistory, setTerminalHistory] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(resume?.hint ?? false);
  const [stepPassed, setStepPassed] = useState(resume?.passed ?? false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const currentStep: ExerciseStep | undefined = steps[stepIdx];

  useEffect(() => {
    if (!finished && currentStep) {
      // Never persist arbitrary terminal input or history (may contain secrets).
      onSave({
        stepId: currentStep.id, selected: selectedOptionId, tokens: builderTokens,
        hint: showHint, passed: stepPassed, updatedAt: new Date().toISOString(),
      });
    }
  }, [finished, currentStep, selectedOptionId, builderTokens, showHint, stepPassed, onSave]);

  const resetStepState = () => {
    setSelectedOptionId(null);
    setBuilderTokens([]);
    setTerminalInput('');
    setTerminalHistory([]);
    setShowHint(false);
    setStepPassed(false);
    setFeedbackError(null);
  };

  const handleNext = () => {
    if (stepIdx + 1 < module.steps.length) {
      setStepIdx((i) => i + 1);
      resetStepState();
    } else {
      setFinished(true);
      onCompleteModule();
    }
  };

  const handleConsequenceSelect = (optId: string, isCorrect: boolean) => {
    setSelectedOptionId(optId);
    if (isCorrect) {
      setStepPassed(true);
      setFeedbackError(null);
    } else {
      setStepPassed(false);
    }
  };

  const handleBuilderCheck = () => {
    if (currentStep?.type !== 'builder') return;
    const assembled = normalizeCmd(builderTokens.join(' '));
    const expected = normalizeCmd(currentStep.expectedCommand);
    if (assembled === expected) {
      setStepPassed(true);
      setFeedbackError(null);
    } else {
      setFeedbackError(t.wrongCommand);
    }
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep?.type !== 'terminal') return;
    const cmd = normalizeCmd(terminalInput);
    if (!cmd) return;

    const matched = currentStep.acceptedCommands.some(
      (accepted) => normalizeCmd(accepted) === cmd
    );

    if (matched) {
      setTerminalHistory((prev) => [
        ...prev,
        `$ ${cmd}`,
        currentStep.terminalOutput,
      ]);
      setStepPassed(true);
      setFeedbackError(null);
    } else {
      setTerminalHistory((prev) => [
        ...prev,
        `$ ${cmd}`,
        `error: command "${cmd}" did not solve this step.`,
      ]);
      setFeedbackError(t.wrongCommand);
    }
    setTerminalInput('');
  };

  if (finished) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 p-8 text-center space-y-5 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-[#0F764A] dark:text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{t.moduleCompletedTitle}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{t.moduleCompletedDesc}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onBackToTrack}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-medium px-5 py-2.5 text-sm transition-colors cursor-pointer"
          >
            {t.backToTrack}
          </button>
          {nextModule && onOpenNextModule && (
            <button
              onClick={() => onOpenNextModule(nextModule.id)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F764A] hover:bg-[#0B5D3A] text-white font-medium px-6 py-2.5 text-sm transition-colors cursor-pointer"
            >
              {t.nextModuleBtn} →
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onBackToTrack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {track.meta.title[lang]} · {t.backToTrack}
        </button>
        <span className="text-xs font-medium px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-[#0F764A] dark:text-emerald-400">
          {t.stepLabel} {stepIdx + 1} / {module.steps.length}
        </span>
      </div>

      {/* Module Header & Theory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              {module.title[lang]}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{module.summary[lang]}</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Lightbulb className="w-3.5 h-3.5 text-[#0F764A] dark:text-emerald-400" />
              {t.theoryTitle}
            </div>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed list-disc pl-5">
              {module.theory[lang].map((point, i) => (
                <li key={i}>{point}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* AI / Vibe-Coding Trap */}
        <div className="lg:col-span-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 p-6 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            {t.aiTrapTitle}
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
            {module.aiTrap.title[lang]}
          </h3>
          <div className="text-xs text-amber-900 dark:text-amber-200 font-medium">{t.aiTrapLabel}</div>
          <pre className="rounded-xl bg-slate-900 text-amber-300 p-3 text-xs font-mono overflow-x-auto">
            {module.aiTrap.badCommand}
          </pre>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {module.aiTrap.explanation[lang]}
          </p>
        </div>
      </div>

      {/* Interactive Practice Step */}
      {currentStep && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0F764A]">
              {t.practiceTitle} · {t.stepLabel} {stepIdx + 1}
            </span>
            {'hint' in currentStep && (
              <button
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {t.showHint}
              </button>
            )}
          </div>

          <p className="text-base font-medium text-slate-900 dark:text-slate-100">{currentStep.prompt[lang]}</p>

          {showHint && 'hint' in currentStep && (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300">
              <strong>{t.hintLabel}:</strong> {currentStep.hint[lang]}
            </div>
          )}

          {/* Type 1: Consequence */}
          {currentStep.type === 'consequence' && (
            <div className="space-y-3">
              {currentStep.command && (
                <pre className="rounded-xl bg-slate-900 text-emerald-300 p-3.5 text-sm font-mono overflow-x-auto">
                  $ {currentStep.command}
                </pre>
              )}
              <div className="grid grid-cols-1 gap-2.5">
                {currentStep.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  let btnStyle =
                    'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100';
                  if (isSelected) {
                    btnStyle = opt.isCorrect
                      ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-[#0F764A] dark:text-emerald-300'
                      : 'border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300';
                  }

                  return (
                    <div key={opt.id} className="space-y-1.5">
                      <button
                        onClick={() => handleConsequenceSelect(opt.id, opt.isCorrect)}
                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${btnStyle}`}
                      >
                        {opt.label[lang]}
                      </button>
                      {isSelected && (
                        <p className="text-xs px-2 text-slate-600 dark:text-slate-400">{opt.explanation[lang]}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Type 2: Command Builder */}
          {currentStep.type === 'builder' && (
            <div className="space-y-4">
              <div className="min-h-12 rounded-xl bg-slate-900 text-emerald-300 px-4 py-3 font-mono text-sm flex flex-wrap items-center gap-2">
                <span className="text-slate-500">$</span>
                {builderTokens.map((tok, i) => (
                  <button
                    key={`${tok}-${i}`}
                    onClick={() =>
                      !stepPassed &&
                      setBuilderTokens((prev) => prev.filter((_, idx) => idx !== i))
                    }
                    className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 hover:border-rose-400 text-emerald-300 cursor-pointer"
                  >
                    {tok}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                {currentStep.tokens.map((tok, i) => (
                  <button
                    key={`${tok}-${i}`}
                    disabled={stepPassed}
                    onClick={() => setBuilderTokens((prev) => [...prev, tok])}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700 text-xs font-mono text-slate-800 dark:text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {tok}
                  </button>
                ))}
              </div>

              {!stepPassed && (
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={handleBuilderCheck}
                    className="rounded-xl bg-[#0F764A] hover:bg-[#0B5D3A] text-white font-medium px-4 py-2 text-sm transition-colors cursor-pointer"
                  >
                    {t.checkAnswer}
                  </button>
                  <button
                    onClick={() => {
                      setBuilderTokens([]);
                      setFeedbackError(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t.clearTokens}
                  </button>
                </div>
              )}

              {stepPassed && (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-4 py-3 text-sm text-[#0F764A] dark:text-emerald-300">
                  <strong>{t.correctAnswer}</strong> {currentStep.explanation[lang]}
                </div>
              )}
            </div>
          )}

          {/* Type 3: Interactive Terminal + Visual State */}
          {currentStep.type === 'terminal' && (
            <div className="space-y-4">
              <SimulatorVisualizer
                state={stepPassed ? currentStep.resultingState : currentStep.initialState}
                lang={lang}
              />

              <div className="rounded-xl bg-slate-950 text-slate-100 p-4 font-mono text-xs sm:text-sm space-y-2">
                {terminalHistory.map((line, i) => (
                  <pre key={i} className="whitespace-pre-wrap text-slate-300">
                    {line}
                  </pre>
                ))}
                {!stepPassed && (
                  <form onSubmit={handleTerminalSubmit} className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400 shrink-0" />
                    <input
                      type="text"
                      value={terminalInput}
                      onChange={(e) => setTerminalInput(e.target.value)}
                      placeholder={t.terminalPlaceholder}
                      className="flex-1 bg-transparent outline-none text-emerald-300 placeholder:text-slate-600"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-sans font-medium cursor-pointer"
                    >
                      {t.runCommand}
                    </button>
                  </form>
                )}
              </div>

              {stepPassed && (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-4 py-3 text-sm text-[#0F764A] dark:text-emerald-300">
                  <strong>{t.correctAnswer}</strong> {currentStep.explanation[lang]}
                </div>
              )}
            </div>
          )}

          {feedbackError && !stepPassed && (
            <div className="text-xs text-rose-600 font-medium">{feedbackError}</div>
          )}

          {stepPassed && (
            <div className="flex justify-end pt-2">
              <button
                onClick={handleNext}
                className="rounded-xl bg-[#0F764A] hover:bg-[#0B5D3A] text-white font-medium px-5 py-2.5 text-sm transition-colors cursor-pointer"
              >
                {stepIdx + 1 < module.steps.length ? t.nextStep : t.finishModule}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex justify-end">
        <a
          href={`https://github.com/lexuskeksus/notaproxy/issues/new?title=${encodeURIComponent(
            `[${track.meta.id}/${module.id}] `
          )}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#0F764A] transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          {t.suggestEdit}
        </a>
      </div>
    </div>
  );
};
